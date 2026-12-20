import type {
  Adjustment,
  AuditLogEntry,
  BillingRule,
  Installment,
  Lease,
  Occupant,
  PayoutConfiguration,
  PromiseToPay,
  Site,
  Space,
  SpacePriceHistoryEntry,
  TenantId,
  Zone,
} from '@core/contracts/domain-types';
import { db } from '@core/persistence/indexeddb/schema';

export interface TenantBackupPayload {
  version: 1;
  exportedAt: string;
  tenantId: TenantId;
  data: {
    sites: Site[];
    zones: Zone[];
    spaces: Space[];
    spacePriceHistory: SpacePriceHistoryEntry[];
    billingRules: BillingRule[];
    payoutConfigurations: PayoutConfiguration[];
    occupants: Occupant[];
    leases: Lease[];
    installments: Installment[];
    adjustments: Adjustment[];
    promisesToPay: PromiseToPay[];
    auditLogs: AuditLogEntry[];
  };
}

export async function exportTenantBackup(tenantId: TenantId): Promise<TenantBackupPayload> {
  const [
    sites,
    zones,
    spaces,
    spacePriceHistory,
    billingRules,
    payoutConfigurations,
    occupants,
    leases,
    installments,
    adjustments,
    promisesToPay,
    auditLogs,
  ] = await Promise.all([
    db.sites.where('tenant_id').equals(tenantId).toArray(),
    db.zones.where('tenant_id').equals(tenantId).toArray(),
    db.spaces.where('tenant_id').equals(tenantId).toArray(),
    db.spacePriceHistory.where('tenant_id').equals(tenantId).toArray(),
    db.billingRules.where('tenant_id').equals(tenantId).toArray(),
    db.payoutConfigurations.where('tenant_id').equals(tenantId).toArray(),
    db.occupants.where('tenant_id').equals(tenantId).toArray(),
    db.leases.where('tenant_id').equals(tenantId).toArray(),
    db.installments.where('tenant_id').equals(tenantId).toArray(),
    db.adjustments.where('tenant_id').equals(tenantId).toArray(),
    db.promisesToPay.where('tenant_id').equals(tenantId).toArray(),
    db.auditLogs.where('tenant_id').equals(tenantId).toArray(),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    tenantId,
    data: {
      sites,
      zones,
      spaces,
      spacePriceHistory,
      billingRules,
      payoutConfigurations,
      occupants,
      leases,
      installments,
      adjustments,
      promisesToPay,
      auditLogs,
    },
  };
}

export async function restoreTenantBackup(
  tenantId: TenantId,
  payload: TenantBackupPayload
): Promise<void> {
  if (
    !payload ||
    payload.version !== 1 ||
    payload.tenantId !== tenantId ||
    !payload.data ||
    !Array.isArray(payload.data.sites)
  ) {
    throw new Error('Sauvegarde invalide ou incompatible avec cet espace.');
  }

  const tables = [
    db.sites,
    db.zones,
    db.spaces,
    db.spacePriceHistory,
    db.billingRules,
    db.payoutConfigurations,
    db.occupants,
    db.leases,
    db.installments,
    db.adjustments,
    db.promisesToPay,
    db.auditLogs,
  ];

  await db.transaction('rw', tables, async () => {
    await Promise.all(tables.map((table) => table.where('tenant_id').equals(tenantId).delete()));

    if (payload.data.sites.length) await db.sites.bulkAdd(payload.data.sites);
    if (payload.data.zones.length) await db.zones.bulkAdd(payload.data.zones);
    if (payload.data.spaces.length) await db.spaces.bulkAdd(payload.data.spaces);
    if (payload.data.spacePriceHistory.length)
      await db.spacePriceHistory.bulkAdd(payload.data.spacePriceHistory);
    if (payload.data.billingRules.length) await db.billingRules.bulkAdd(payload.data.billingRules);
    if (payload.data.payoutConfigurations.length)
      await db.payoutConfigurations.bulkAdd(payload.data.payoutConfigurations);
    if (payload.data.occupants.length) await db.occupants.bulkAdd(payload.data.occupants);
    if (payload.data.leases.length) await db.leases.bulkAdd(payload.data.leases);
    if (payload.data.installments.length) await db.installments.bulkAdd(payload.data.installments);
    if (payload.data.adjustments.length) await db.adjustments.bulkAdd(payload.data.adjustments);
    if (payload.data.promisesToPay.length)
      await db.promisesToPay.bulkAdd(payload.data.promisesToPay);
    if (payload.data.auditLogs.length) await db.auditLogs.bulkAdd(payload.data.auditLogs);
  });
}
