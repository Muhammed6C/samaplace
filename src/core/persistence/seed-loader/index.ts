import { db } from '@core/persistence/indexeddb/schema';
import { localPrefs } from '@core/persistence/local-storage';
import platformData from '@data/platform/platform-seed.json';
import sandagaData from '@data/tenant-marche-sandaga/seed.json';
import ucadData from '@data/tenant-campus-ucad/seed.json';
import type {
  BillingRule,
  Installment,
  Listing,
  Lease,
  Occupant,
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

      for (const dataset of [sandagaData, ucadData]) {
        await db.sites.bulkPut(dataset.sites as Site[]);
        await db.zones.bulkPut(dataset.zones as Zone[]);
        await db.spaces.bulkPut(dataset.spaces as Space[]);
        await db.spacePriceHistory.bulkPut((dataset.spacePriceHistory ?? []) as SpacePriceHistoryEntry[]);
        await db.listings.bulkPut((dataset.listings ?? []) as Listing[]);
        await db.billingRules.bulkPut(dataset.billingRules as BillingRule[]);
        await db.occupants.bulkPut(dataset.occupants as Occupant[]);
        await db.leases.bulkPut(dataset.leases as Lease[]);
        await db.installments.bulkPut(dataset.installments as Installment[]);
        await db.publicLinks.bulkPut(dataset.publicLinks as PublicPaymentLink[]);
      }
    }
  );

  localPrefs.markSeeded();
}
