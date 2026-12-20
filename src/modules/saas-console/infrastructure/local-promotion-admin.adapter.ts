import type { EntityId, PlatformPromoCode, PlatformPromotion } from '@core/contracts/domain-types';
import type { PlatformPromotionAdminPort } from '@core/contracts/ports';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';
import { localPrefs } from '@core/persistence/local-storage';
import { assertAnyPlatformPermission, assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { auditService } from '@core/audit';

function validateDates(startsAt: string, endsAt: string | null) {
  if (!Number.isFinite(Date.parse(startsAt))) throw new Error('La date de début est invalide.');
  if (endsAt && (!Number.isFinite(Date.parse(endsAt)) || Date.parse(endsAt) <= Date.parse(startsAt))) {
    throw new Error('La date de fin doit être postérieure à la date de début.');
  }
}

function validateLimit(value: number | null, label: string) {
  if (value !== null && (!Number.isInteger(value) || value < 1)) throw new Error(`${label} doit être un entier positif.`);
}

export class LocalPromotionAdminAdapter implements PlatformPromotionAdminPort {
  async listPromotions(): Promise<PlatformPromotion[]> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(localPrefs.getSession()?.user.id, ['promotions:read', 'promotions:manage', 'dashboard:read']);
    return db.platformPromotions.toArray();
  }

  async getPromotion(id: EntityId): Promise<PlatformPromotion | null> {
    await assertAnyPlatformPermission(localPrefs.getSession()?.user.id, ['promotions:read', 'promotions:manage']);
    return (await db.platformPromotions.get(id)) ?? null;
  }

  async savePromotion(
    input: Omit<PlatformPromotion, 'id' | 'createdAt' | 'updatedAt' | 'redemptionCount'> & { id?: EntityId }
  ): Promise<PlatformPromotion> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'promotions:manage');
    if (!input.name.trim()) throw new Error('Le nom de la promotion est obligatoire.');
    validateDates(input.startsAt, input.endsAt);
    validateLimit(input.maxRedemptions, 'La limite globale');
    validateLimit(input.perClientLimit, 'La limite par client');
    if (!input.planIds.length) throw new Error('Sélectionnez au moins une offre.');
    const planIds = new Set(input.planIds);
    if (planIds.size !== input.planIds.length) throw new Error('Une offre ne peut être sélectionnée qu’une fois.');
    for (const planId of planIds) {
      const plan = await db.subscriptionPlans.get(planId);
      if (!plan || plan.status !== 'ACTIVE') throw new Error('Toutes les offres ciblées doivent être actives.');
    }
    if (input.discount.type === 'PERCENTAGE') {
      if (!Number.isInteger(input.discount.valueBasisPoints) || input.discount.valueBasisPoints < 1 || input.discount.valueBasisPoints > 10000) {
        throw new Error('La réduction doit être comprise entre 0,01 % et 100 %.');
      }
    } else {
      assertIntegerFcfa(input.discount.valueFcfa, 'montant de la réduction');
      if (input.discount.valueFcfa < 1) throw new Error('La réduction fixe doit être supérieure à zéro.');
    }
    const now = new Date().toISOString();
    const existing = input.id ? await db.platformPromotions.get(input.id) : undefined;
    if (input.maxRedemptions !== null && input.maxRedemptions < (existing?.redemptionCount ?? 0)) {
      throw new Error('La limite globale ne peut pas être inférieure aux utilisations déjà enregistrées.');
    }
    const time = Date.now();
    const requestedStatus = input.status;
    const status = ['DRAFT', 'PAUSED', 'ARCHIVED'].includes(requestedStatus)
      ? requestedStatus
      : input.endsAt && Date.parse(input.endsAt) <= time ? 'EXPIRED'
        : Date.parse(input.startsAt) > time ? 'SCHEDULED' : 'ACTIVE';
    const promotion: PlatformPromotion = {
      ...input,
      status,
      id: input.id ?? `promo_${Date.now()}`,
      redemptionCount: existing?.redemptionCount ?? 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await db.platformPromotions.put(promotion);
    const actor = localPrefs.getSession()?.user.id;
    if (actor) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: existing ? 'PLATFORM_PROMOTION_UPDATED' : 'PLATFORM_PROMOTION_CREATED', entityType: 'PlatformPromotion', entityId: promotion.id, beforeSummary: existing ? JSON.stringify({ name: existing.name, status: existing.status, discount: existing.discount, planIds: existing.planIds }) : null, afterSummary: JSON.stringify({ name: promotion.name, status: promotion.status, discount: promotion.discount, planIds: promotion.planIds, startsAt: promotion.startsAt, endsAt: promotion.endsAt, maxRedemptions: promotion.maxRedemptions }) });
    return promotion;
  }

  async listPromoCodes(): Promise<PlatformPromoCode[]> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(localPrefs.getSession()?.user.id, ['promotions:read', 'promotions:manage']);
    return db.platformPromoCodes.toArray();
  }

  async savePromoCode(
    input: Omit<PlatformPromoCode, 'id' | 'createdAt' | 'updatedAt' | 'redemptionCount'> & { id?: EntityId }
  ): Promise<PlatformPromoCode> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'promotions:manage');
    const code = input.code.trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{2,29}$/.test(code)) throw new Error('Utilisez 3 à 30 caractères : lettres, chiffres ou tiret.');
    validateDates(input.startsAt, input.endsAt);
    validateLimit(input.maxRedemptions, 'La limite d’utilisation du code');
    validateLimit(input.perClientLimit, 'La limite par client');
    if (!input.planIds.length) throw new Error('Sélectionnez au moins une offre pour ce code.');
    if (new Set(input.planIds).size !== input.planIds.length) throw new Error('Une offre ne peut être sélectionnée qu’une fois.');
    for (const planId of input.planIds) {
      const plan = await db.subscriptionPlans.get(planId);
      if (!plan || plan.status !== 'ACTIVE') throw new Error('Toutes les offres ciblées doivent être actives.');
    }
    if (input.discount.type === 'PERCENTAGE') {
      if (!Number.isInteger(input.discount.valueBasisPoints) || input.discount.valueBasisPoints < 1 || input.discount.valueBasisPoints > 10000) {
        throw new Error('La réduction doit être comprise entre 0,01 % et 100 %.');
      }
    } else {
      assertIntegerFcfa(input.discount.valueFcfa, 'montant de la réduction');
      if (input.discount.valueFcfa < 1) throw new Error('La réduction fixe doit être supérieure à zéro.');
    }
    const duplicate = await db.platformPromoCodes.where('code').equals(code).first();
    if (duplicate && duplicate.id !== input.id) throw new Error('Ce code promotionnel existe déjà.');
    const now = new Date().toISOString();
    const existing = input.id ? await db.platformPromoCodes.get(input.id) : undefined;
    if (input.maxRedemptions !== null && input.maxRedemptions < (existing?.redemptionCount ?? 0)) {
      throw new Error('La limite du code ne peut pas être inférieure aux utilisations déjà enregistrées.');
    }
    const startsAt = new Date(input.startsAt).toISOString();
    const endsAt = input.endsAt ? new Date(input.endsAt).toISOString() : null;
    const status = input.status === 'PAUSED' || input.status === 'ARCHIVED'
      ? input.status
      : endsAt && Date.parse(endsAt) <= Date.now() ? 'EXPIRED' : 'ACTIVE';
    const promoCode: PlatformPromoCode = {
      ...input,
      code,
      startsAt,
      endsAt,
      status,
      id: input.id ?? `code_${Date.now()}`,
      redemptionCount: existing?.redemptionCount ?? 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await db.platformPromoCodes.put(promoCode);
    const actor = localPrefs.getSession()?.user.id;
    if (actor) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: existing ? 'PLATFORM_PROMO_CODE_UPDATED' : 'PLATFORM_PROMO_CODE_CREATED', entityType: 'PlatformPromoCode', entityId: promoCode.id, beforeSummary: existing ? JSON.stringify({ code: existing.code, status: existing.status, discount: existing.discount, planIds: existing.planIds }) : null, afterSummary: JSON.stringify({ code: promoCode.code, status: promoCode.status, discount: promoCode.discount, planIds: promoCode.planIds, maxRedemptions: promoCode.maxRedemptions }) });
    return promoCode;
  }
}

export const localPromotionAdminAdapter = new LocalPromotionAdminAdapter();
