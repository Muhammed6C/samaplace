import type {
  AuthSession,
  EntityId,
  FcfaAmount,
  MobileMoneyProvider,
  Occupant,
  PaymentIntent,
  PublicPaymentLink,
  Receipt,
  Space,
  Installment,
  WebhookOutcome,
} from '@core/contracts/domain-types';
import type { ExecutionContext, PaymentPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { addFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';
import { paymentInFlightLock } from '@core/domain-engines/idempotency';
import { computeTransparentFeeBreakdown } from '@modules/payments-receipts/domain/fee-breakdown';
import { simulateNetworkLatency, useSandboxStore } from '@core/sandbox';
import { auditService } from '@core/audit';
import { domainEventBus } from '@core/contracts/events';

export class LocalPaymentAdapter implements PaymentPort {
  async canInitiatePayments(ctx: ExecutionContext): Promise<boolean> {
    const tenantId = requireTenantId(ctx);
    const [payout, spaces, rule] = await Promise.all([
      db.payoutConfigurations.where('tenant_id').equals(tenantId).first(),
      db.spaces.where('tenant_id').equals(tenantId).toArray(),
      db.billingRules.where('tenant_id').equals(tenantId).first(),
    ]);
    return payout?.status === 'VERIFIED' && spaces.some((space) => !space.archivedAt) && Boolean(rule);
  }

  async initiatePayment(
    ctx: ExecutionContext,
    input: {
      installmentId: EntityId;
      provider: MobileMoneyProvider;
      payerPhone: string;
      amountFcfa?: FcfaAmount;
      idempotencyKey: string;
      initiatedByRole: AuthSession['user']['role'];
    }
  ): Promise<PaymentIntent> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'initiation paiement Mobile Money');
    if (!(await this.canInitiatePayments(ctx))) {
      throw new Error(
        'Paiements désactivés : configurez les biens, les règles de loyer et vérifiez le compte d’encaissement.'
      );
    }

    const existing = await db.paymentIntents
      .where('idempotencyKey')
      .equals(input.idempotencyKey)
      .first();
    if (existing) {
      return existing;
    }

    if (!paymentInFlightLock.acquire(input.idempotencyKey)) {
      throw new Error('Double clic bloqué : transaction déjà en cours.');
    }

    try {
      const [inst, rule] = await Promise.all([
        db.installments.get(input.installmentId),
        db.billingRules.where('tenant_id').equals(tenantId).first(),
      ]);
      if (!inst || inst.tenant_id !== tenantId) {
        throw new Error('Échéance introuvable.');
      }

      const dueRemaining = Math.max(
        0,
        subtractFcfa(addFcfa(inst.dueAmountFcfa, inst.adjustedAmountFcfa), inst.paidAmountFcfa)
      );
      if (dueRemaining <= 0) {
        throw new Error('Échéance déjà soldée.');
      }

      const requested = input.amountFcfa === undefined ? dueRemaining : Math.trunc(input.amountFcfa);
      if (!Number.isFinite(requested) || requested <= 0) {
        throw new Error('Le montant du paiement doit être plus grand que 0 F.');
      }
      if (requested > dueRemaining) {
        throw new Error(`Le montant dépasse le reste à payer (${dueRemaining} F).`);
      }

      const breakdown = computeTransparentFeeBreakdown(requested, rule?.aggregatorFeePercentBp ?? 100);
      const now = new Date().toISOString();
      const intent: PaymentIntent = {
        id: `pay_${Date.now()}`,
        tenant_id: tenantId,
        installmentId: inst.id,
        idempotencyKey: input.idempotencyKey,
        provider: input.provider,
        principalFcfa: breakdown.principalFcfa,
        feeFcfa: breakdown.feeFcfa,
        totalChargedFcfa: breakdown.totalChargedFcfa,
        payerPhone: input.payerPhone,
        initiatedByRole: input.initiatedByRole,
        status: 'INITIATED',
        externalTxRef: `SBX_${input.provider}_${Date.now()}`,
        failureReason: null,
        createdAt: now,
        updatedAt: now,
      };

      await db.paymentIntents.add(intent);
      const configuredOutcome = useSandboxStore.getState().nextWebhookOutcome;
      return this.simulateWebhook(ctx, intent.id, configuredOutcome);
    } finally {
      paymentInFlightLock.release(input.idempotencyKey);
    }
  }

  async simulateWebhook(
    ctx: ExecutionContext,
    paymentIntentId: EntityId,
    outcome: WebhookOutcome
  ): Promise<PaymentIntent> {
    const tenantId = requireTenantId(ctx);
    const intent = await db.paymentIntents.get(paymentIntentId);
    if (!intent || intent.tenant_id !== tenantId) {
      throw new Error('Intention de paiement introuvable.');
    }

    // Dédoublonnage webhook si déjà finalisé
    if (intent.status === 'SUCCEEDED' || intent.status === 'FAILED') {
      return intent;
    }

    const now = new Date().toISOString();
    if (outcome === 'PENDING_24H') {
      await db.paymentIntents.update(intent.id, { status: 'PENDING_24H', updatedAt: now });
      return { ...intent, status: 'PENDING_24H', updatedAt: now };
    }

    if (outcome === 'FAILED') {
      await db.paymentIntents.update(intent.id, {
        status: 'FAILED',
        failureReason: 'SIMULATED_INSUFFICIENT_FUNDS',
        updatedAt: now,
      });
      domainEventBus.publish({ type: 'PAYMENT_FAILED', tenantId, paymentIntentId: intent.id });
      return { ...intent, status: 'FAILED', failureReason: 'SIMULATED_INSUFFICIENT_FUNDS', updatedAt: now };
    }

    const inst = await db.installments.get(intent.installmentId);
    const lease = inst ? await db.leases.get(inst.leaseId) : undefined;
    const [occupant, space] = await Promise.all([
      lease ? db.occupants.get(lease.occupantId) : Promise.resolve(undefined),
      lease ? db.spaces.get(lease.spaceId) : Promise.resolve(undefined),
    ]);
    if (inst) {
      const newPaid = addFcfa(inst.paidAmountFcfa, intent.principalFcfa);
      const effectiveDue = addFcfa(inst.dueAmountFcfa, inst.adjustedAmountFcfa);
      const remaining = Math.max(0, subtractFcfa(effectiveDue, newPaid));
      await db.installments.update(inst.id, {
        paidAmountFcfa: newPaid,
        status: remaining > 0 ? 'PARTIAL' : 'PAID',
        version: inst.version + 1,
      });
    }

    const receiptNumber = `REC-${tenantId.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const receipt: Receipt = {
      id: `rec_${Date.now()}`,
      tenant_id: tenantId,
      receiptNumber,
      paymentIntentId: intent.id,
      installmentId: intent.installmentId,
      occupantName: occupant?.fullName ?? intent.payerPhone,
      spaceCode: space?.code ?? intent.installmentId,
      amountPaidFcfa: intent.principalFcfa,
      feeFcfa: intent.feeFcfa,
      verificationHash: `qr_${intent.idempotencyKey.slice(-8)}`,
      issuedAt: now,
    };

    await db.receipts.add(receipt);
    await db.paymentIntents.update(intent.id, { status: 'SUCCEEDED', updatedAt: now });

    await auditService.append({
      tenant_id: tenantId,
      actorUserId: ctx.actorUserId,
      actorRole: intent.initiatedByRole,
      supportGrantId: ctx.supportGrantId,
      action: 'PAYMENT_CONFIRMED',
      entityType: 'PaymentIntent',
      entityId: intent.id,
      beforeSummary: intent.status,
      afterSummary: `SUCCEEDED ${intent.principalFcfa} FCFA (${receiptNumber})`,
    });

    domainEventBus.publish({
      type: 'PAYMENT_CONFIRMED',
      tenantId,
      installmentId: intent.installmentId,
      receiptNumber,
    });

    return { ...intent, status: 'SUCCEEDED', updatedAt: now };
  }

  async listPaymentIntents(ctx: ExecutionContext, installmentId?: EntityId): Promise<PaymentIntent[]> {
    const tenantId = requireTenantId(ctx);
    const items = await db.paymentIntents.where('tenant_id').equals(tenantId).toArray();
    return installmentId ? items.filter((p) => p.installmentId === installmentId) : items;
  }

  async listReceipts(ctx: ExecutionContext, installmentId?: EntityId): Promise<Receipt[]> {
    const tenantId = requireTenantId(ctx);
    const items = await db.receipts.where('tenant_id').equals(tenantId).toArray();
    return installmentId ? items.filter((r) => r.installmentId === installmentId) : items;
  }

  async getReceiptByNumber(receiptNumber: string): Promise<Receipt | null> {
    const found = await db.receipts.where('receiptNumber').equals(receiptNumber).first();
    return found ?? null;
  }

  async getPublicLink(
    token: string
  ): Promise<{ link: PublicPaymentLink; installment: Installment; occupant: Occupant; space: Space } | null> {
    const link = await db.publicLinks.get(token);
    if (!link) return null;
    const [installment, occupant] = await Promise.all([
      db.installments.get(link.installmentId),
      db.occupants.get(link.occupantId),
    ]);
    if (!installment || !occupant) return null;
    const lease = await db.leases.get(installment.leaseId);
    const space = lease ? await db.spaces.get(lease.spaceId) : undefined;
    if (!space) return null;
    return { link, installment, occupant, space };
  }
}

export const localPaymentAdapter = new LocalPaymentAdapter();
