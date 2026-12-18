import type { ModuleCode, SubscriptionPlan, Tenant, TenantSubscription, User } from '@core/contracts/domain-types';
import type { OwnerRegistrationPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';

const DEFAULT_MODULES: ModuleCode[] = [
  'institution-setup',
  'occupants-leases',
  'payments-receipts',
  'field-agent',
  'arrears-incidents',
  'analytics-reconciliation',
];

function toLegacyPlan(plan: SubscriptionPlan['limits']): Tenant['plan'] {
  if (plan.maxSpaces <= 150) return 'STARTER';
  if (plan.maxSpaces <= 500) return 'PRO';
  return 'ENTERPRISE';
}

function createSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'espace';
}

export class LocalOwnerRegistrationAdapter implements OwnerRegistrationPort {
  async registerOwner(input: Parameters<OwnerRegistrationPort['registerOwner']>[0]) {
    await simulateNetworkLatency();

    return db.transaction('rw', [db.tenants, db.users, db.subscriptionPlans, db.trialPolicies, db.subscriptions], async () => {
      const plan = await db.subscriptionPlans.get(input.planId);
      if (!plan || plan.status !== 'ACTIVE') {
        throw new Error('Cette offre n’est plus disponible. Choisissez une offre active.');
      }

      const existingUser = await db.users.where('phone').equals(input.phone).first();
      if (existingUser) throw new Error('Un compte existe déjà pour ce numéro. Connectez-vous ou utilisez un autre numéro.');

      const policy = await db.trialPolicies.get('platform-default');
      if (!policy) throw new Error('La politique d’essai n’est pas configurée.');

      const now = new Date();
      const nowIso = now.toISOString();
      const suffix = `${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`;
      const tenantId = `ten_${suffix}`;
      const ownerId = `usr_${suffix}`;
      const subscriptionId = `sub_${suffix}`;
      const baseSlug = createSlug(input.tenantName);
      let slug = baseSlug;
      let suffixNumber = 2;
      while (await db.tenants.where('slug').equals(slug).first()) {
        slug = `${baseSlug}-${suffixNumber}`;
        suffixNumber += 1;
      }

      const tenant: Tenant = {
        id: tenantId,
        slug,
        name: input.tenantName.trim(),
        type: input.tenantType,
        status: 'ACTIVE',
        plan: toLegacyPlan(plan.limits),
        maxSpacesQuota: plan.limits.maxSpaces,
        maxAgentsQuota: plan.limits.maxUsers,
        enabledModules: [...DEFAULT_MODULES],
        createdAt: nowIso,
      };
      const owner: User = {
        id: ownerId,
        phone: input.phone,
        fullName: input.fullName.trim(),
        role: 'INSTITUTION_ADMIN',
        tenantId,
        preferredLocale: input.preferredLocale,
        status: 'ACTIVE',
      };
      const isTrial = policy.enabled;
      const subscription: TenantSubscription = {
        id: subscriptionId,
        tenant_id: tenantId,
        planId: plan.id,
        status: isTrial ? 'TRIAL' : 'ACTIVE',
        startsAt: nowIso,
        endsAt: isTrial ? new Date(now.getTime() + policy.durationDays * 24 * 60 * 60 * 1000).toISOString() : null,
        createdAt: nowIso,
        history: [{
          id: `sub_event_${suffix}`,
          type: isTrial ? 'TRIAL_STARTED' : 'ACTIVATED',
          createdAt: nowIso,
        }],
      };

      await db.tenants.add(tenant);
      await db.users.add(owner);
      await db.subscriptions.add(subscription);
      return { tenant, owner, subscription };
    });
  }
}

export const localOwnerRegistrationAdapter = new LocalOwnerRegistrationAdapter();
