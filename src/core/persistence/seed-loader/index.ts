import { db } from '@core/persistence/indexeddb/schema';
import { localPrefs } from '@core/persistence/local-storage';
import platformData from '@data/platform/platform-seed.json';
import sandagaData from '@data/tenant-marche-sandaga/seed.json';
import ucadData from '@data/tenant-campus-ucad/seed.json';
import { adminDashboardDemoSubscriptions, adminDashboardDemoTenants, adminDashboardDemoUsers } from '@data/platform/admin-dashboard-demo';
import type {
  BillingRule,
  Installment,
  Listing,
  Lease,
  Occupant,
  PayoutConfiguration,
  PublicPaymentLink,
  Site,
  Space,
  SpacePriceHistoryEntry,
  SubscriptionPlan,
  Tenant,
  TenantSubscription,
  TrialPolicy,
  User,
  Zone,
} from '@core/contracts/domain-types';

/**
 * Initialise IndexedDB de manière idempotente avec les jeux de données JSON locaux.
 */
export async function ensureSeedsLoaded(): Promise<void> {
  if (localPrefs.isSeeded()) {
    await loadAdminDashboardDemoData();
    return;
  }

  if (localPrefs.wasSeededBeforePayouts()) {
    if (!localPrefs.hadPayoutSeed()) {
      await db.transaction('rw', [db.payoutConfigurations], async () => {
        for (const tenantId of ['ten_sandaga', 'ten_ucad']) {
          const existing = await db.payoutConfigurations.where('tenant_id').equals(tenantId).first();
          if (!existing) {
            const verifiedAt = new Date().toISOString();
            await db.payoutConfigurations.put({
              id: `payout_${tenantId}`, tenant_id: tenantId, provider: 'WAVE',
              accountHolder: 'Compte de démonstration', accountLast4: tenantId === 'ten_ucad' ? '5678' : '1234',
              status: 'VERIFIED', updatedAt: verifiedAt, verifiedAt,
            });
          }
        }
      });
    }
    localPrefs.markSeeded();
    await loadAdminDashboardDemoData();
    return;
  }

  await db.transaction(
    'rw',
    [
      db.tenants,
      db.subscriptionPlans,
      db.trialPolicies,
      db.subscriptions,
      db.users,
      db.sites,
      db.zones,
      db.spaces,
      db.spacePriceHistory,
      db.listings,
      db.billingRules,
      db.payoutConfigurations,
      db.occupants,
      db.leases,
      db.installments,
      db.publicLinks,
    ],
    async () => {
      await db.tenants.bulkPut(platformData.tenants as Tenant[]);
      await db.users.bulkPut(platformData.users as User[]);
      await db.subscriptionPlans.bulkPut(platformData.subscriptionPlans as SubscriptionPlan[]);
      await db.trialPolicies.put(platformData.trialPolicy as TrialPolicy);
      await db.subscriptions.bulkPut(platformData.subscriptions as TenantSubscription[]);

      for (const dataset of [sandagaData, ucadData] as Array<typeof sandagaData & {
        spacePriceHistory?: SpacePriceHistoryEntry[];
        listings?: Listing[];
      }>) {
        const extendedDataset = dataset;
        await db.sites.bulkPut(dataset.sites as Site[]);
        await db.zones.bulkPut(dataset.zones as Zone[]);
        await db.spaces.bulkPut(dataset.spaces as Space[]);
        await db.spacePriceHistory.bulkPut(extendedDataset.spacePriceHistory ?? []);
        await db.listings.bulkPut(extendedDataset.listings ?? []);
        await db.billingRules.bulkPut(dataset.billingRules as BillingRule[]);
        const payout: PayoutConfiguration = {
          id: `payout_${dataset.sites[0]?.tenant_id ?? 'demo'}`,
          tenant_id: dataset.sites[0]?.tenant_id ?? 'demo',
          provider: 'WAVE',
          accountHolder: 'Compte de démonstration',
          accountLast4: dataset.sites[0]?.tenant_id.includes('ucad') ? '5678' : '1234',
          status: 'VERIFIED',
          updatedAt: new Date().toISOString(),
          verifiedAt: new Date().toISOString(),
        };
        if (dataset.sites[0]) await db.payoutConfigurations.put(payout);
        await db.occupants.bulkPut(dataset.occupants as Occupant[]);
        await db.leases.bulkPut(dataset.leases as Lease[]);
        await db.installments.bulkPut(dataset.installments as Installment[]);
        await db.publicLinks.bulkPut(dataset.publicLinks as PublicPaymentLink[]);
      }
    }
  );

  localPrefs.markSeeded();
  await loadAdminDashboardDemoData();
}

/** Additively enriches existing installations without overwriting their local changes. */
async function loadAdminDashboardDemoData(): Promise<void> {
  await db.transaction('rw', [db.tenants, db.subscriptions, db.users], async () => {
    for (const tenant of adminDashboardDemoTenants) {
      if (!(await db.tenants.get(tenant.id))) await db.tenants.add(tenant);
    }
    for (const subscription of adminDashboardDemoSubscriptions) {
      if (!(await db.subscriptions.get(subscription.id))) await db.subscriptions.add(subscription);
    }
    for (const user of adminDashboardDemoUsers) {
      if (!(await db.users.get(user.id))) await db.users.add(user);
    }
  });
}
