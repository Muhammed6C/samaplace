import type {
  EntityId,
  SubscriptionPlan,
  TenantSubscription,
  TrialPolicy,
} from '@core/contracts/domain-types';
import type { SubscriptionAdminPort } from '@core/contracts/ports';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';
import { localPrefs } from '@core/persistence/local-storage';
import { assertAnyPlatformPermission, assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { auditService } from '@core/audit';

export class LocalSubscriptionAdminAdapter implements SubscriptionAdminPort {
  async listPlans(includeInactive = false): Promise<SubscriptionPlan[]> {
    await simulateNetworkLatency();
    const plans = await db.subscriptionPlans.toArray();
    return includeInactive ? plans : plans.filter((plan) => plan.status === 'ACTIVE');
  }

  async savePlan(
    input: Omit<SubscriptionPlan, 'id' | 'createdAt' | 'updatedAt'> & { id?: EntityId }
  ): Promise<SubscriptionPlan> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'subscriptions:manage');
    if (!input.name.trim()) throw new Error('Le nom de l’offre est obligatoire.');
    assertIntegerFcfa(input.priceFcfa, 'prix de l’offre');
    if (input.priceFcfa < 0) throw new Error('Le prix de l’offre ne peut pas être négatif.');
    if (!Number.isInteger(input.limits.maxSpaces) || input.limits.maxSpaces < 1) {
      throw new Error('La limite de locaux doit être un entier supérieur à zéro.');
    }
    if (!Number.isInteger(input.limits.maxUsers) || input.limits.maxUsers < 1) {
      throw new Error('La limite de membres doit être un entier supérieur à zéro.');
    }

    const now = new Date().toISOString();
    const existing = input.id ? await db.subscriptionPlans.get(input.id) : undefined;
    const plan: SubscriptionPlan = {
      ...input,
      id: input.id ?? `plan_${Date.now()}`,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await db.subscriptionPlans.put(plan);
    const actor = localPrefs.getSession()?.user.id;
    if (actor) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: existing ? 'PLATFORM_PLAN_UPDATED' : 'PLATFORM_PLAN_CREATED', entityType: 'SubscriptionPlan', entityId: plan.id, beforeSummary: existing ? JSON.stringify({ name: existing.name, priceFcfa: existing.priceFcfa, billingPeriod: existing.billingPeriod, limits: existing.limits, status: existing.status }) : null, afterSummary: JSON.stringify({ name: plan.name, priceFcfa: plan.priceFcfa, billingPeriod: plan.billingPeriod, limits: plan.limits, status: plan.status }) });
    return plan;
  }

  async getTrialPolicy(): Promise<TrialPolicy> {
    const policy = await db.trialPolicies.get('platform-default');
    if (!policy) throw new Error('La politique d’essai n’est pas configurée.');
    return policy;
  }

  async saveTrialPolicy(input: Omit<TrialPolicy, 'updatedAt'>): Promise<TrialPolicy> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'settings:manage');
    if (!Number.isInteger(input.durationDays) || input.durationDays < 1 || input.durationDays > 365) {
      throw new Error('La durée d’essai doit être comprise entre 1 et 365 jours.');
    }
    if (input.defaultPlanId && !(await db.subscriptionPlans.get(input.defaultPlanId))) {
      throw new Error('L’offre sélectionnée est introuvable.');
    }
    const policy: TrialPolicy = { ...input, updatedAt: new Date().toISOString() };
    await db.trialPolicies.put(policy);
    const actor = localPrefs.getSession()?.user.id;
    if (actor) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_TRIAL_POLICY_UPDATED', entityType: 'TrialPolicy', entityId: policy.id, beforeSummary: null, afterSummary: JSON.stringify({ enabled: policy.enabled, durationDays: policy.durationDays, defaultPlanId: policy.defaultPlanId }) });
    return policy;
  }

  async listSubscriptions(): Promise<TenantSubscription[]> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(localPrefs.getSession()?.user.id, ['subscriptions:read', 'subscriptions:manage', 'clients:read', 'clients:manage', 'dashboard:read']);
    return db.subscriptions.toArray();
  }

  async updateSubscriptionStatus(
    subscriptionId: EntityId,
    status: TenantSubscription['status'],
    reason?: string
  ): Promise<TenantSubscription> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'subscriptions:manage');
    let previousStatus: TenantSubscription['status'] | undefined;
    const updated = await db.transaction('rw', [db.subscriptions], async () => {
      const current = await db.subscriptions.get(subscriptionId);
      if (!current) throw new Error('Souscription introuvable.');
      previousStatus = current.status;
      if (current.status === status) return current;
      const now = new Date().toISOString();
      const history = [...(current.history ?? []), {
        id: `sub_event_${Date.now()}`,
        type: status === 'SUSPENDED' ? 'SUSPENDED' : current.status === 'SUSPENDED' ? 'REACTIVATED' : 'ACTIVATED',
        createdAt: now,
        reason: reason?.trim() || undefined,
      } as const];
      const updated: TenantSubscription = {
        ...current,
        status,
        previousStatus: status === 'SUSPENDED'
          ? current.status === 'SUSPENDED' ? current.previousStatus ?? 'ACTIVE' : current.status
          : null,
        history,
      };
      await db.subscriptions.put(updated);
      return updated;
    });
    const actor = localPrefs.getSession()?.user.id;
    if (actor && previousStatus !== status) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: status === 'SUSPENDED' ? 'PLATFORM_SUBSCRIPTION_SUSPENDED' : 'PLATFORM_SUBSCRIPTION_STATUS_CHANGED', entityType: 'TenantSubscription', entityId: subscriptionId, beforeSummary: JSON.stringify({ status: previousStatus }), afterSummary: JSON.stringify({ status, reason: reason?.trim() || null }) });
    return updated;
  }

  async changeSubscriptionPlan(subscriptionId: EntityId, planId: EntityId): Promise<TenantSubscription> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'subscriptions:manage');
    const updated = await db.transaction('rw', [db.subscriptions, db.subscriptionPlans, db.tenants], async () => {
      const subscription = await db.subscriptions.get(subscriptionId);
      if (!subscription) throw new Error('Souscription introuvable.');
      const plan = await db.subscriptionPlans.get(planId);
      if (!plan || plan.status !== 'ACTIVE') throw new Error('Choisissez une offre active.');
      if (subscription.planId === plan.id) return subscription;

      const now = new Date().toISOString();
      const updated: TenantSubscription = {
        ...subscription,
        planId: plan.id,
        history: [...(subscription.history ?? []), {
          id: `sub_event_${Date.now()}`,
          type: 'PLAN_CHANGED',
          createdAt: now,
          fromPlanId: subscription.planId,
          toPlanId: plan.id,
        }],
      };
      const tenant = await db.tenants.get(subscription.tenant_id);
      if (!tenant) throw new Error('Espace client introuvable.');
      await db.tenants.put({
        ...tenant,
        plan: plan.limits.maxSpaces <= 150 ? 'STARTER' : plan.limits.maxSpaces <= 500 ? 'PRO' : 'ENTERPRISE',
        maxSpacesQuota: plan.limits.maxSpaces,
        maxAgentsQuota: plan.limits.maxUsers,
      });
      await db.subscriptions.put(updated);
      return updated;
    });
    const actor = localPrefs.getSession()?.user.id;
    if (actor && updated) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_PLAN_CHANGED', entityType: 'TenantSubscription', entityId: updated.id, beforeSummary: null, afterSummary: JSON.stringify({ planId: updated.planId }) });
    return updated;
  }
}

export const localSubscriptionAdminAdapter = new LocalSubscriptionAdminAdapter();
