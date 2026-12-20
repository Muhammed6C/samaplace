import type { AuthSession, EntityId, PaymentIntent, Receipt, WebhookOutcome } from '@core/contracts/domain-types';
import type { ExecutionContext, PaymentPort } from '@core/contracts/ports';
import { addFcfa, subtractFcfa } from '@core/domain-engines/fcfa-money';
import { paymentInFlightLock } from '@core/domain-engines/idempotency';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { isEffectivelyOnline, simulateNetworkLatency, useSandboxStore } from '@core/sandbox';
import { auditService } from '@core/audit';
import { domainEventBus } from '@core/contracts/events';
import { calculerFraisPaiement } from '../domain/calcul-frais';
import type { NotificationSmsSimulee } from '../domain/modeles-paiement';
import { depotPaiementsLocal } from './depot-paiements-local';

const smsSimules = new Map<string, NotificationSmsSimulee>();
const id = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export class AdaptateurPaiementSandbox implements PaymentPort {
  async canInitiatePayments(ctx: ExecutionContext): Promise<boolean> { return Boolean(requireTenantId(ctx)); }
  async initiatePayment(ctx: ExecutionContext, input: { installmentId: EntityId; provider: PaymentIntent['provider']; payerPhone: string; idempotencyKey: string; initiatedByRole: AuthSession['user']['role'] }): Promise<PaymentIntent> {
    const tenantId = assertWritableContext(ctx, 'initiation paiement Mobile Money');
    const existante = await depotPaiementsLocal.trouverTransactionEnCours(tenantId, input.installmentId);
    if (existante) return existante;
    if (!paymentInFlightLock.acquire(input.idempotencyKey)) {
      const enCours = await depotPaiementsLocal.trouverTransactionEnCours(tenantId, input.installmentId);
      if (enCours) return enCours;
      throw new Error('Une vérification est déjà en cours.');
    }
    try {
      const echeance = await depotPaiementsLocal.getEcheance(input.installmentId);
      if (!echeance || echeance.tenant_id !== tenantId) throw new Error('Échéance introuvable.');
      const montantDu = Math.max(0, subtractFcfa(addFcfa(echeance.dueAmountFcfa, echeance.adjustedAmountFcfa), echeance.paidAmountFcfa));
      if (montantDu === 0) throw new Error('Cette échéance est déjà réglée.');
      const regle = await depotPaiementsLocal.getRegleFacturation(tenantId);
      const frais = calculerFraisPaiement(montantDu, regle?.aggregatorFeePercentBp ?? 100);
      const maintenant = new Date().toISOString();
      const transaction: PaymentIntent = { id: id('pay'), tenant_id: tenantId, installmentId: echeance.id, idempotencyKey: input.idempotencyKey, provider: input.provider, principalFcfa: frais.montantDu, feeFcfa: frais.fraisOperateur, totalChargedFcfa: frais.totalADebiter, payerPhone: input.payerPhone, initiatedByRole: input.initiatedByRole, status: 'INITIATED', externalTxRef: id(`SBX_${input.provider}`), failureReason: null, createdAt: maintenant, updatedAt: maintenant };
      await depotPaiementsLocal.enregistrerTransaction(transaction);
      try {
        await simulateNetworkLatency();
        if (!isEffectivelyOnline()) throw new Error('NETWORK_OFFLINE');
        return this.appliquerOutcome(ctx, transaction, useSandboxStore.getState().nextWebhookOutcome);
      } catch (error) {
        if (error instanceof Error && error.message === 'NETWORK_OFFLINE') return depotPaiementsLocal.mettreAJourTransaction(transaction.id, { failureReason: 'Connexion indisponible : votre demande est conservée. Ne payez pas une seconde fois.', updatedAt: new Date().toISOString() });
        throw error;
      }
    } finally { paymentInFlightLock.release(input.idempotencyKey); }
  }
  async simulateWebhook(ctx: ExecutionContext, transactionId: EntityId, outcome: WebhookOutcome): Promise<PaymentIntent> { await simulateNetworkLatency(); return this.appliquerOutcome(ctx, await this.transactionDuTenant(ctx, transactionId), outcome); }
  async verifierStatutTransaction(ctx: ExecutionContext, transactionId: EntityId): Promise<PaymentIntent> {
    const transaction = await this.transactionDuTenant(ctx, transactionId);
    if (transaction.status !== 'PENDING_24H') return transaction;
    try { await simulateNetworkLatency(); if (!isEffectivelyOnline()) throw new Error('NETWORK_OFFLINE'); return this.appliquerOutcome(ctx, transaction, useSandboxStore.getState().nextWebhookOutcome); }
    catch (error) { if (error instanceof Error && error.message === 'NETWORK_OFFLINE') return depotPaiementsLocal.mettreAJourTransaction(transaction.id, { failureReason: 'Connexion indisponible : votre demande est conservée. Ne payez pas une seconde fois.', updatedAt: new Date().toISOString() }); throw error; }
  }
  listPaymentIntents(ctx: ExecutionContext, echeanceId?: EntityId) { return depotPaiementsLocal.listerTransactions(requireTenantId(ctx), echeanceId); }
  async listReceipts(ctx: ExecutionContext, echeanceId?: EntityId): Promise<Receipt[]> {
    const rows = await depotPaiementsLocal.listerRecus(requireTenantId(ctx));
    return echeanceId ? rows.filter((x) => x.installmentId === echeanceId) : rows;
  }
  getReceiptByNumber(numero: string) { return depotPaiementsLocal.getRecuParNumero(numero); }
  async getPublicLink(): Promise<null> { return null; }
  listerRecus(ctx: ExecutionContext) { return depotPaiementsLocal.listerRecus(requireTenantId(ctx)); }
  listerEcheancesOuvertes(ctx: ExecutionContext) { return depotPaiementsLocal.listerEcheancesOuvertes(requireTenantId(ctx)); }
  listerSms(transactionId?: string) { return [...smsSimules.values()].filter((sms) => !transactionId || sms.transactionId === transactionId); }
  private async transactionDuTenant(ctx: ExecutionContext, transactionId: EntityId): Promise<PaymentIntent> { const transaction = await depotPaiementsLocal.getTransaction(transactionId); if (!transaction || transaction.tenant_id !== requireTenantId(ctx)) throw new Error('Transaction introuvable.'); return transaction; }
  private async appliquerOutcome(ctx: ExecutionContext, transaction: PaymentIntent, outcome: WebhookOutcome): Promise<PaymentIntent> {
    if (transaction.status === 'SUCCEEDED' || transaction.status === 'FAILED') return transaction;
    const maintenant = new Date().toISOString();
    if (outcome === 'PENDING_24H') return depotPaiementsLocal.mettreAJourTransaction(transaction.id, { status: 'PENDING_24H', updatedAt: maintenant, failureReason: 'Vérification en cours — ne pas repayer.' });
    if (outcome === 'FAILED') { const echec = await depotPaiementsLocal.mettreAJourTransaction(transaction.id, { status: 'FAILED', updatedAt: maintenant, failureReason: 'Le paiement n’a pas été confirmé. Aucun montant n’a été débité.' }); this.sms(echec, 'ECHEC', echec.failureReason); domainEventBus.publish({ type: 'PAYMENT_FAILED', tenantId: transaction.tenant_id, paymentIntentId: transaction.id }); return echec; }
    const echeance = await depotPaiementsLocal.getEcheance(transaction.installmentId);
    if (echeance) await depotPaiementsLocal.mettreAJourEcheance(echeance.id, { paidAmountFcfa: addFcfa(echeance.paidAmountFcfa, transaction.principalFcfa), status: 'PAID', version: echeance.version + 1 });
    const recu: Receipt = { id: id('rec'), tenant_id: transaction.tenant_id, receiptNumber: `REC-${transaction.tenant_id.toUpperCase()}-${Date.now().toString().slice(-6)}`, paymentIntentId: transaction.id, installmentId: transaction.installmentId, occupantName: transaction.payerPhone, spaceCode: transaction.installmentId, amountPaidFcfa: transaction.principalFcfa, feeFcfa: transaction.feeFcfa, verificationHash: `SPV-${transaction.id.slice(-10)}`, issuedAt: maintenant };
    await depotPaiementsLocal.enregistrerRecu(recu);
    const confirme = await depotPaiementsLocal.mettreAJourTransaction(transaction.id, { status: 'SUCCEEDED', updatedAt: maintenant, failureReason: null });
    this.sms(confirme, 'ENVOYE', `Votre loyer est payé. Reçu ${recu.receiptNumber} : ${transaction.principalFcfa} FCFA.`);
    await auditService.append({ tenant_id: transaction.tenant_id, actorUserId: ctx.actorUserId, actorRole: transaction.initiatedByRole, supportGrantId: ctx.supportGrantId, action: 'PAYMENT_CONFIRMED', entityType: 'PaymentIntent', entityId: transaction.id, beforeSummary: transaction.status, afterSummary: `SUCCEEDED ${recu.receiptNumber}` });
    domainEventBus.publish({ type: 'PAYMENT_CONFIRMED', tenantId: transaction.tenant_id, installmentId: transaction.installmentId, receiptNumber: recu.receiptNumber });
    return confirme;
  }
  private sms(transaction: PaymentIntent, statut: NotificationSmsSimulee['statut'], contenu: string | null) { const smsId = id('sms'); smsSimules.set(smsId, { id: smsId, transactionId: transaction.id, destinataire: transaction.payerPhone, contenu: contenu ?? '', statut, creeLe: new Date().toISOString() }); }
}
export const adaptateurPaiementSandbox = new AdaptateurPaiementSandbox();
