import type { BillingRule, EntityId, Installment, PaymentIntent, Receipt, TenantId } from '@core/contracts/domain-types';
import { db } from '@core/persistence/indexeddb/schema';
/** Seul point du module autorisé à parler à IndexedDB. */
export class DepotPaiementsLocal {
  async trouverTransactionEnCours(tenantId: TenantId, echeanceId: EntityId): Promise<PaymentIntent | null> { const rows = await db.paymentIntents.where('tenant_id').equals(tenantId).toArray(); return rows.find((x) => x.installmentId === echeanceId && (x.status === 'INITIATED' || x.status === 'PENDING_24H')) ?? null; }
  enregistrerTransaction(x: PaymentIntent): Promise<EntityId> { return db.paymentIntents.add(x); }
  async mettreAJourTransaction(id: EntityId, patch: Partial<PaymentIntent>): Promise<PaymentIntent> { await db.paymentIntents.update(id, patch); const x = await db.paymentIntents.get(id); if (!x) throw new Error('Transaction introuvable après mise à jour.'); return x; }
  getTransaction(id: EntityId): Promise<PaymentIntent | undefined> { return db.paymentIntents.get(id); }
  async listerTransactions(t: TenantId, echeanceId?: EntityId): Promise<PaymentIntent[]> { const rows = await db.paymentIntents.where('tenant_id').equals(t).toArray(); return echeanceId ? rows.filter((x) => x.installmentId === echeanceId) : rows; }
  getEcheance(id: EntityId): Promise<Installment | undefined> { return db.installments.get(id); }
  getRegleFacturation(tenantId: TenantId): Promise<BillingRule | undefined> { return db.billingRules.where('tenant_id').equals(tenantId).first(); }
  async listerEcheancesOuvertes(t: TenantId): Promise<Installment[]> { return (await db.installments.where('tenant_id').equals(t).toArray()).filter((x) => x.status !== 'PAID'); }
  mettreAJourEcheance(id: EntityId, patch: Partial<Installment>): Promise<number> { return db.installments.update(id, patch); }
  enregistrerRecu(x: Receipt): Promise<EntityId> { return db.receipts.add(x); }
  listerRecus(t: TenantId): Promise<Receipt[]> { return db.receipts.where('tenant_id').equals(t).toArray(); }
  async getRecuParNumero(n: string): Promise<Receipt | null> { return (await db.receipts.where('receiptNumber').equals(n).first()) ?? null; }
}
export const depotPaiementsLocal = new DepotPaiementsLocal();
