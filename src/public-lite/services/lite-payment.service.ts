import { db } from '@core/persistence/indexeddb/schema';
import { ensureSeedsLoaded } from '@core/persistence/seed-loader';
import { calculateFeeFcfa, addFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';
import { buildPaymentIdempotencyKey, generateAttemptNonce, paymentInFlightLock } from '@core/domain-engines/idempotency';
import type { MobileMoneyProvider, PaymentIntent, Receipt } from '@core/contracts/domain-types';

export async function loadPublicSmsPayment(token: string) {
  await ensureSeedsLoaded();
  const link = await db.publicLinks.get(token);
  if (!link) return null;

  const [installment, occupant, rule] = await Promise.all([
    db.installments.get(link.installmentId),
    db.occupants.get(link.occupantId),
    db.billingRules.where('tenant_id').equals(link.tenant_id).first(),
  ]);
  if (!installment || !occupant) return null;

  const principal = Math.max(0, subtractFcfa(installment.dueAmountFcfa, installment.paidAmountFcfa));
  const fee = calculateFeeFcfa(principal, rule?.aggregatorFeePercentBp ?? 100);
  return {
    link,
    installment,
    occupant,
    principal,
    fee,
    total: addFcfa(principal, fee),
  };
}

export async function verifyPublicReceipt(receiptNumber: string): Promise<Receipt | null> {
  await ensureSeedsLoaded();
  const found = await db.receipts.where('receiptNumber').equals(receiptNumber).first();
  return found ?? null;
}

export async function submitLiteSandboxPayment(
  token: string,
  provider: MobileMoneyProvider
): Promise<{ intent: PaymentIntent; receipt: Receipt }> {
  const details = await loadPublicSmsPayment(token);
  if (!details) throw new Error('Lien SMS invalide ou expiré.');

  const key = buildPaymentIdempotencyKey(details.link.tenant_id, details.installment.id, generateAttemptNonce());
  if (!paymentInFlightLock.acquire(key)) {
    throw new Error('Paiement déjà en cours de traitement.');
  }

  try {
    const now = new Date().toISOString();
    const intent: PaymentIntent = {
      id: `pay_${Date.now()}`,
      tenant_id: details.link.tenant_id,
      installmentId: details.installment.id,
      idempotencyKey: key,
      provider,
      principalFcfa: details.principal,
      feeFcfa: details.fee,
      totalChargedFcfa: details.total,
      payerPhone: details.occupant.phone,
      initiatedByRole: 'OCCUPANT',
      status: 'SUCCEEDED',
      externalTxRef: `SIM_${provider}_${Date.now()}`,
      failureReason: null,
      createdAt: now,
      updatedAt: now,
    };

    const receiptNumber = `REC-${details.link.tenant_id.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const receipt: Receipt = {
      id: `rec_${Date.now()}`,
      tenant_id: details.link.tenant_id,
      receiptNumber,
      paymentIntentId: intent.id,
      installmentId: details.installment.id,
      occupantName: details.occupant.fullName,
      spaceCode: details.installment.leaseId,
      amountPaidFcfa: details.principal,
      feeFcfa: details.fee,
      verificationHash: `qr_${intent.idempotencyKey.slice(-8)}`,
      issuedAt: now,
    };

    await db.paymentIntents.put(intent);
    await db.receipts.put(receipt);
    await db.installments.update(details.installment.id, {
      paidAmountFcfa: addFcfa(details.installment.paidAmountFcfa, details.principal),
      status: 'PAID',
    });

    return { intent, receipt };
  } finally {
    paymentInFlightLock.release(key);
  }
}
