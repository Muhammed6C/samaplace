import type { ModuleCode, SubscriptionPlan, Tenant, TenantSubscription, User } from '@core/contracts/domain-types';
import type { OwnerRegistrationPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';

function discountedPrice(price: number, discount: { type: 'PERCENTAGE'; valueBasisPoints: number } | { type: 'FIXED_AMOUNT'; valueFcfa: number }) {
  return discount.type === 'PERCENTAGE'
    ? Math.max(0, price - Math.round(price * discount.valueBasisPoints / 10_000))
    : Math.max(0, price - discount.valueFcfa);
}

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

    return db.transaction('rw', [db.tenants, db.users, db.subscriptionPlans, db.trialPolicies, db.subscriptions, db.platformPromotions, db.platformPromoCodes], async () => {
      const plan = await db.subscriptionPlans.get(input.planId);
      if (!plan || plan.status !== 'ACTIVE') {
        throw new Error('Cette offre n’est plus disponible. Choisissez une offre active.');
      }

      const existingUser = await db.users.where('phone').equals(input.phone).first();
      const invitedOwner = existingUser?.role === 'INSTITUTION_ADMIN' && existingUser.tenantId === null
        && Boolean(existingUser.emailVerifiedAt || existingUser.phoneVerifiedAt);
      if (existingUser && !invitedOwner) throw new Error('Un compte existe déjà pour ce numéro. Connectez-vous ou utilisez un autre numéro.');

      const now = new Date();
      const nowIso = now.toISOString();
      const normalizedCode = input.promoCode?.trim().toUpperCase();
      const promoCode = normalizedCode ? await db.platformPromoCodes.where('code').equals(normalizedCode).first() : undefined;
      if (normalizedCode && !promoCode) throw new Error('Ce code promo est introuvable.');
      if (promoCode) {
        if (promoCode.status !== 'ACTIVE' || Date.parse(promoCode.startsAt) > now.getTime() || (promoCode.endsAt && Date.parse(promoCode.endsAt) <= now.getTime())) {
          throw new Error('Ce code promo n’est pas actif à cette date.');
        }
        if (!promoCode.planIds.includes(plan.id)) throw new Error('Ce code promo ne s’applique pas à l’offre choisie.');
        if (promoCode.maxRedemptions !== null && promoCode.redemptionCount >= promoCode.maxRedemptions) throw new Error('Ce code promo a atteint sa limite d’utilisation.');
      }

      const activePromotions = (await db.platformPromotions.where('status').equals('ACTIVE').toArray())
        .filter((promotion) => promotion.planIds.includes(plan.id)
          && Date.parse(promotion.startsAt) <= now.getTime()
          && (!promotion.endsAt || Date.parse(promotion.endsAt) > now.getTime())
          && (promotion.maxRedemptions === null || promotion.redemptionCount < promotion.maxRedemptions));
      const automaticPromotion = activePromotions.sort((a, b) =>
        discountedPrice(plan.priceFcfa, a.discount) - discountedPrice(plan.priceFcfa, b.discount)
      )[0];
      if (promoCode && automaticPromotion) {
        throw new Error('Une promotion est déjà active sur cette offre. Le code promo ne peut pas être utilisé en même temps.');
      }
      const appliedDiscount = promoCode?.discount ?? automaticPromotion?.discount;
      const priceAfterDiscount = appliedDiscount ? discountedPrice(plan.priceFcfa, appliedDiscount) : plan.priceFcfa;

      const policy = await db.trialPolicies.get('platform-default');
      if (!policy) throw new Error('La politique d’essai n’est pas configurée.');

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
        ...existingUser,
        id: ownerId,
        phone: input.phone,
        fullName: input.fullName.trim(),
        role: 'INSTITUTION_ADMIN',
        tenantId,
        preferredLocale: input.preferredLocale,
        status: 'ACTIVE',
      };
      if (invitedOwner && existingUser) owner.id = existingUser.id;
      const isTrial = policy.enabled;
      const subscription: TenantSubscription = {
        id: subscriptionId,
        tenant_id: tenantId,
        planId: plan.id,
        status: isTrial ? 'TRIAL' : 'ACTIVE',
        startsAt: nowIso,
        endsAt: isTrial ? new Date(now.getTime() + policy.durationDays * 24 * 60 * 60 * 1000).toISOString() : null,
        appliedPromotionId: promoCode ? undefined : automaticPromotion?.id,
        promoCodeId: promoCode?.id,
        priceBeforeDiscountFcfa: plan.priceFcfa,
        priceAfterDiscountFcfa: priceAfterDiscount,
        createdAt: nowIso,
        history: [{
          id: `sub_event_${suffix}`,
          type: isTrial ? 'TRIAL_STARTED' : 'ACTIVATED',
          createdAt: nowIso,
        }],
      };

      await db.tenants.add(tenant);
      if (invitedOwner) await db.users.put(owner);
      else await db.users.add(owner);
      await db.subscriptions.add(subscription);
      if (promoCode) await db.platformPromoCodes.update(promoCode.id, { redemptionCount: promoCode.redemptionCount + 1, updatedAt: nowIso });
      else if (automaticPromotion) await db.platformPromotions.update(automaticPromotion.id, { redemptionCount: automaticPromotion.redemptionCount + 1, updatedAt: nowIso });
      return { tenant, owner, subscription };
    });
  }
}

export const localOwnerRegistrationAdapter = new LocalOwnerRegistrationAdapter();
