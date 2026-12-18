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
    return plan;
  }

  async getTrialPolicy(): Promise<TrialPolicy> {
    const policy = await db.trialPolicies.get('platform-default');
    if (!policy) throw new Error('La politique d’essai n’est pas configurée.');
    return policy;
  }

  async saveTrialPolicy(input: Omit<TrialPolicy, 'updatedAt'>): Promise<TrialPolicy> {
    await simulateNetworkLatency();
    if (!Number.isInteger(input.durationDays) || input.durationDays < 1 || input.durationDays > 365) {
      throw new Error('La durée d’essai doit être comprise entre 1 et 365 jours.');
    }
    if (input.defaultPlanId && !(await db.subscriptionPlans.get(input.defaultPlanId))) {
      throw new Error('L’offre sélectionnée est introuvable.');
    }
    const policy: TrialPolicy = { ...input, updatedAt: new Date().toISOString() };
    await db.trialPolicies.put(policy);
    return policy;
  }

  async listSubscriptions(): Promise<TenantSubscription[]> {
    await simulateNetworkLatency();
    return db.subscriptions.toArray();
  }

  async updateSubscriptionStatus(
    subscriptionId: EntityId,
    status: TenantSubscription['status']
  ): Promise<TenantSubscription> {
    await simulateNetworkLatency();
    await db.subscriptions.update(subscriptionId, { status });
    const subscription = await db.subscriptions.get(subscriptionId);
    if (!subscription) throw new Error('Souscription introuvable.');
    return subscription;
  }
}

export const localSubscriptionAdminAdapter = new LocalSubscriptionAdminAdapter();
