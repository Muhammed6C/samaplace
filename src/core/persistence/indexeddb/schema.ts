import Dexie, { type Table } from 'dexie';
import type {
  Adjustment,
  AuditLogEntry,
  BillingRule,
  FieldTour,
  FieldVisit,
  Incident,
  Installment,
  Listing,
  Lease,
  MediaBlobRecord,
  Occupant,
  OfflineSyncItem,
  PlatformPromoCode,
  PlatformPromotion,
  PlatformAdminAccount,
  PlatformAdminRole,
  PaymentIntent,
  PayoutConfiguration,
  PromiseToPay,
  PublicPaymentLink,
  SpacePriceHistoryEntry,
  Receipt,
  Site,
  Space,
  Tenant,
  TenantSubscription,
  SubscriptionPlan,
  TrialPolicy,
  TeamMember,
  User,
  Zone,
} from '@core/contracts/domain-types';

export interface OtpChallengeRecord {
  challengeId: string;
  phone: string;
  code: string;
  expiresAt: string;
}

export class SamaPlaceDatabase extends Dexie {
  tenants!: Table<Tenant, string>;
  subscriptionPlans!: Table<SubscriptionPlan, string>;
  trialPolicies!: Table<TrialPolicy, string>;
  platformPromotions!: Table<PlatformPromotion, string>;
  platformPromoCodes!: Table<PlatformPromoCode, string>;
  platformAdminAccounts!: Table<PlatformAdminAccount, string>;
  platformAdminRoles!: Table<PlatformAdminRole, string>;
  subscriptions!: Table<TenantSubscription, string>;
  users!: Table<User, string>;
  otpChallenges!: Table<OtpChallengeRecord, string>;
  sites!: Table<Site, string>;
  zones!: Table<Zone, string>;
  spaces!: Table<Space, string>;
  spacePriceHistory!: Table<SpacePriceHistoryEntry, string>;
  listings!: Table<Listing, string>;
  billingRules!: Table<BillingRule, string>;
  payoutConfigurations!: Table<PayoutConfiguration, string>;
  teamMembers!: Table<TeamMember, string>;
  occupants!: Table<Occupant, string>;
  leases!: Table<Lease, string>;
  installments!: Table<Installment, string>;
  adjustments!: Table<Adjustment, string>;
  paymentIntents!: Table<PaymentIntent, string>;
  receipts!: Table<Receipt, string>;
  publicLinks!: Table<PublicPaymentLink, string>;
  fieldTours!: Table<FieldTour, string>;
  fieldVisits!: Table<FieldVisit, string>;
  promisesToPay!: Table<PromiseToPay, string>;
  incidents!: Table<Incident, string>;
  mediaBlobs!: Table<MediaBlobRecord, string>;
  offlineSyncQueue!: Table<OfflineSyncItem, string>;
  auditLogs!: Table<AuditLogEntry, string>;

  constructor() {
    super('SamaPlaceL1DB');
    this.version(1).stores({
      tenants: 'id, slug, status',
      users: 'id, phone, role, tenantId',
      otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id',
      zones: 'id, tenant_id, siteId',
      spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id',
      occupants: 'id, tenant_id, phone',
      leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate',
      adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status',
      receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId',
      fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId',
      promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status',
      mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt',
      auditLogs: 'id, sequence, tenant_id, timestamp',
    });
    this.version(2).stores({
      tenants: 'id, slug, status',
      users: 'id, phone, role, tenantId',
      otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id',
      zones: 'id, tenant_id, siteId',
      spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id',
      occupants: 'id, tenant_id, phone',
      leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate',
      adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status',
      receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId',
      fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId',
      promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status',
      mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt',
      auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status',
      trialPolicies: 'id',
      subscriptions: 'id, tenant_id, planId, status, endsAt',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt',
      listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(3).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(4).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status', teamMembers: 'id, tenant_id, phone, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(5).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status', teamMembers: 'id, tenant_id, phone, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      platformPromotions: 'id, status, startsAt, endsAt', platformPromoCodes: 'id, promotionId, code, status, startsAt, endsAt',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(6).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status', teamMembers: 'id, tenant_id, phone, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      platformPromotions: 'id, status, startsAt, endsAt', platformPromoCodes: 'id, promotionId, code, status, startsAt, endsAt',
      platformAdminAccounts: 'id, userId, status, phone',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(7).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status', teamMembers: 'id, tenant_id, phone, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      platformPromotions: 'id, status, startsAt, endsAt', platformPromoCodes: 'id, promotionId, code, status, startsAt, endsAt',
      platformAdminAccounts: 'id, userId, status, phone', platformAdminRoles: 'id, status, systemProtected',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    });
    this.version(8).stores({
      tenants: 'id, slug, status', users: 'id, phone, role, tenantId', otpChallenges: 'challengeId, phone',
      sites: 'id, tenant_id', zones: 'id, tenant_id, siteId', spaces: 'id, tenant_id, zoneId, code, occupancyStatus',
      billingRules: 'id, tenant_id', payoutConfigurations: 'id, tenant_id, status', teamMembers: 'id, tenant_id, phone, status',
      occupants: 'id, tenant_id, phone', leases: 'id, tenant_id, occupantId, spaceId, status',
      installments: 'id, tenant_id, leaseId, status, dueDate', adjustments: 'id, tenant_id, installmentId',
      paymentIntents: 'id, tenant_id, installmentId, idempotencyKey, status', receipts: 'id, tenant_id, receiptNumber, paymentIntentId',
      publicLinks: 'token, tenant_id, installmentId', fieldTours: 'id, tenant_id, agentUserId, tourDate',
      fieldVisits: 'id, tenant_id, agentUserId, occupantId', promisesToPay: 'id, tenant_id, installmentId, status',
      incidents: 'id, tenant_id, spaceId, status', mediaBlobs: 'id, tenant_id',
      offlineSyncQueue: 'id, tenant_id, agentUserId, status, createdAt', auditLogs: 'id, sequence, tenant_id, timestamp',
      subscriptionPlans: 'id, status', trialPolicies: 'id', subscriptions: 'id, tenant_id, planId, status, endsAt',
      platformPromotions: 'id, status, startsAt, endsAt', platformPromoCodes: 'id, code, status, startsAt, endsAt',
      platformAdminAccounts: 'id, userId, status, phone', platformAdminRoles: 'id, status, systemProtected',
      spacePriceHistory: 'id, tenant_id, spaceId, effectiveAt', listings: 'id, tenant_id, slug, status, propertyId',
    }).upgrade(async (transaction) => {
      const promotionRows = await transaction.table('platformPromotions').toArray() as PlatformPromotion[];
      const activePlans = (await transaction.table('subscriptionPlans').toArray() as SubscriptionPlan[])
        .filter((plan) => plan.status === 'ACTIVE').map((plan) => plan.id);
      const promotionById = new Map(promotionRows.map((promotion) => [promotion.id, promotion]));
      const codeTable = transaction.table('platformPromoCodes');
      const legacyCodes = await codeTable.toArray() as Array<Record<string, unknown>>;
      for (const legacy of legacyCodes) {
        const promotionId = typeof legacy.promotionId === 'string' ? legacy.promotionId : '';
        const linkedPromotion = promotionById.get(promotionId);
        const code = { ...legacy };
        delete code.promotionId;
        await codeTable.put({
          ...code,
          discount: linkedPromotion?.discount ?? { type: 'PERCENTAGE', valueBasisPoints: 1000 },
          planIds: linkedPromotion?.planIds ?? activePlans,
          perClientLimit: linkedPromotion?.perClientLimit ?? null,
        });
      }
    });
  }
}

export const db = new SamaPlaceDatabase();
