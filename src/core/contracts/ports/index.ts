import type {
  Adjustment,
  AuditLogEntry,
  AuthSession,
  BillingRule,
  EntityId,
  FcfaAmount,
  FieldTour,
  FieldVisit,
  Incident,
  Installment,
  Lease,
  MobileMoneyProvider,
  Occupant,
  PayoutConfiguration,
  OfflineSyncItem,
  PaymentIntent,
  PlatformActivitySeriesPoint,
  PlatformAdminAccount,
  PlatformAdminRole,
  PlatformAnalyticsQuery,
  PlatformAuditEvent,
  PlatformAuditFilter,
  PlatformDashboardSummary,
  PlatformPaymentSettings,
  PlatformPaymentTransaction,
  PlatformPermissionDefinition,
  PlatformPlanPopularity,
  PlatformPromoCode,
  PlatformPromotion,
  PlatformRevenueSeriesPoint,
  PlatformSetting,
  PromiseToPay,
  PublicListing,
  PublicPaymentLink,
  Receipt,
  Listing,
  Site,
  Space,
  SpacePriceHistoryEntry,
  SubscriptionPlan,
  SupportGrant,
  TeamMember,
  Tenant,
  TenantId,
  TenantSubscription,
  TrialPolicy,
  User,
  WebhookOutcome,
  Zone,
} from '@core/contracts/domain-types';

/**
 * Contrats abstraits (Ports Hexagonaux).
 * En L1 : implémentés par les adaptateurs locaux (IndexedDB / JSON / Simulateur).
 * En L2 : remplaçables par des adaptateurs HTTP REST sans toucher aux UI ni aux domaines.
 */

export interface ExecutionContext {
  tenantId: TenantId | null;
  actorUserId: EntityId;
  readOnly: boolean;
  supportGrantId: string | null;
}

export interface AuthPort {
  loginWithCredentials(phone: string, secret: string): Promise<AuthSession>;
  requestOtp(phone: string): Promise<{ challengeId: string; simulatedOtpHint: string }>;
  verifyOtp(challengeId: string, code: string): Promise<AuthSession>;
  startSupportSession(superAdminId: EntityId, targetTenantId: TenantId, reason: string): Promise<AuthSession>;
  endSupportSession(): Promise<AuthSession>;
  getCurrentSession(): Promise<AuthSession | null>;
  logout(): Promise<void>;
}

export interface TenantPort {
  listTenants(): Promise<Tenant[]>;
  getTenantById(tenantId: TenantId): Promise<Tenant | null>;
  getTenantBySlug(slug: string): Promise<Tenant | null>;
  createTenant(input: Omit<Tenant, 'id' | 'createdAt'>): Promise<Tenant>;
  updateTenantStatus(tenantId: TenantId, status: Tenant['status'], reason?: string): Promise<Tenant>;
  updateTenantModules(tenantId: TenantId, modules: Tenant['enabledModules']): Promise<Tenant>;
  listUsers(tenantId: TenantId | null): Promise<User[]>;
}

/** Administration des offres et de la politique d'essai à l'échelle plateforme. */
export interface SubscriptionAdminPort {
  listPlans(includeInactive?: boolean): Promise<SubscriptionPlan[]>;
  savePlan(
    plan: Omit<SubscriptionPlan, 'id' | 'createdAt' | 'updatedAt'> & { id?: EntityId }
  ): Promise<SubscriptionPlan>;
  getTrialPolicy(): Promise<TrialPolicy>;
  saveTrialPolicy(policy: Omit<TrialPolicy, 'updatedAt'>): Promise<TrialPolicy>;
  listSubscriptions(): Promise<TenantSubscription[]>;
  updateSubscriptionStatus(
    subscriptionId: EntityId,
    status: TenantSubscription['status'],
    reason?: string
  ): Promise<TenantSubscription>;
  changeSubscriptionPlan(subscriptionId: EntityId, planId: EntityId): Promise<TenantSubscription>;
}

/** Analyses agrégées plateforme ; les périodes sont semi-ouvertes et datées du fuseau demandé. */
export interface PlatformAnalyticsPort {
  getDashboardSummary(query: PlatformAnalyticsQuery): Promise<PlatformDashboardSummary>;
  getRevenueSeries(query: PlatformAnalyticsQuery): Promise<PlatformRevenueSeriesPoint[]>;
  getActivitySeries(query: PlatformAnalyticsQuery): Promise<PlatformActivitySeriesPoint[]>;
  getPlanPopularity(query: PlatformAnalyticsQuery): Promise<PlatformPlanPopularity[]>;
}

/** Administration des promotions et codes associés. */
export interface PlatformPromotionAdminPort {
  listPromotions(): Promise<PlatformPromotion[]>;
  getPromotion(id: EntityId): Promise<PlatformPromotion | null>;
  savePromotion(input: Omit<PlatformPromotion, 'id' | 'createdAt' | 'updatedAt' | 'redemptionCount'> & { id?: EntityId }): Promise<PlatformPromotion>;
  listPromoCodes(): Promise<PlatformPromoCode[]>;
  savePromoCode(input: Omit<PlatformPromoCode, 'id' | 'createdAt' | 'updatedAt' | 'redemptionCount'> & { id?: EntityId }): Promise<PlatformPromoCode>;
}

/** Consultation des transactions d'abonnement et configuration des règles de paiement. */
export interface PlatformPaymentAdminPort {
  listPlatformPayments(filters?: { tenantId?: TenantId; status?: PlatformPaymentTransaction['status']; from?: string; to?: string }): Promise<PlatformPaymentTransaction[]>;
  getPlatformPayment(id: EntityId): Promise<PlatformPaymentTransaction | null>;
  getPaymentSettings(): Promise<PlatformPaymentSettings>;
  savePaymentSettings(input: Omit<PlatformPaymentSettings, 'updatedAt' | 'updatedByUserId'>): Promise<PlatformPaymentSettings>;
}

/** Comptes opérateurs du backoffice, distincts des comptes clients. */
export interface PlatformAccountAdminPort {
  listPlatformAccounts(): Promise<PlatformAdminAccount[]>;
  getPlatformAccount(id: EntityId): Promise<PlatformAdminAccount | null>;
  invitePlatformAccount(input: {
    fullName: string;
    phone: string;
    email?: string;
    roleIds: EntityId[];
  }): Promise<PlatformAdminAccount>;
  updatePlatformAccountStatus(id: EntityId, status: PlatformAdminAccount['status'], reason?: string): Promise<PlatformAdminAccount>;
  createUserInvitation(input: { firstName: string; lastName: string; phone: string; email: string; role: 'INSTITUTION_ADMIN' | 'OCCUPANT' }): Promise<User>;
  updateUserRole(userId: EntityId, role: 'INSTITUTION_ADMIN' | 'OCCUPANT'): Promise<User>;
  verifyUserInvitation(token: string): Promise<User>;
  linkOccupantAccount(userId: EntityId, joinCode: string): Promise<User>;
}

/** Catalogue des rôles et permissions accordés aux opérateurs de plateforme. */
export interface PlatformAccessControlPort {
  listPlatformRoles(): Promise<PlatformAdminRole[]>;
  listPlatformPermissions(): Promise<PlatformPermissionDefinition[]>;
  savePlatformRole(input: Omit<PlatformAdminRole, 'id' | 'createdAt' | 'updatedAt' | 'systemProtected'> & { id?: EntityId }): Promise<PlatformAdminRole>;
  updatePlatformRoleStatus(id: EntityId, status: PlatformAdminRole['status']): Promise<PlatformAdminRole>;
  assignPlatformRoles(accountId: EntityId, roleIds: EntityId[]): Promise<PlatformAdminAccount>;
}

/** Paramètres de plateforme. Les secrets ne sont écrits que via des commandes dédiées côté adaptateur. */
export interface PlatformSettingsPort {
  listPlatformSettings(category?: PlatformSetting['category']): Promise<PlatformSetting[]>;
  savePlatformSetting(input: Pick<PlatformSetting, 'key' | 'category' | 'value'>): Promise<PlatformSetting>;
}

/** Journal plateforme en ajout seul ; aucune méthode de modification ou suppression n'est exposée. */
export interface PlatformAuditPort {
  listPlatformAuditEvents(filter?: PlatformAuditFilter): Promise<PlatformAuditEvent[]>;
  appendPlatformAuditEvent(input: Omit<PlatformAuditEvent, 'id' | 'occurredAt'>): Promise<PlatformAuditEvent>;
}

/** Inscription libre : crée le propriétaire, son tenant et sa souscription dans un seul cas d'usage. */
export interface OwnerRegistrationPort {
  registerOwner(input: {
    fullName: string;
    phone: string;
    preferredLocale: User['preferredLocale'];
    tenantName: string;
    tenantType: Tenant['type'];
    planId: EntityId;
    promoCode?: string;
  }): Promise<{ tenant: Tenant; owner: User; subscription: TenantSubscription }>;
}

export interface SetupPort {
  listSites(ctx: ExecutionContext): Promise<Site[]>;
  listZones(ctx: ExecutionContext): Promise<Zone[]>;
  listSpaces(ctx: ExecutionContext): Promise<Space[]>;
  listSpacePriceHistory(ctx: ExecutionContext, spaceId?: EntityId): Promise<SpacePriceHistoryEntry[]>;
  createSite(ctx: ExecutionContext, input: Omit<Site, 'id' | 'tenant_id' | 'archivedAt'>): Promise<Site>;
  updateSite(ctx: ExecutionContext, siteId: EntityId, input: Pick<Site, 'name' | 'city'>): Promise<Site>;
  archiveSite(ctx: ExecutionContext, siteId: EntityId): Promise<Site>;
  createZone(ctx: ExecutionContext, input: Omit<Zone, 'id' | 'tenant_id' | 'archivedAt'>): Promise<Zone>;
  updateZone(ctx: ExecutionContext, zoneId: EntityId, input: Pick<Zone, 'siteId' | 'name'>): Promise<Zone>;
  archiveZone(ctx: ExecutionContext, zoneId: EntityId): Promise<Zone>;
  createSpace(ctx: ExecutionContext, input: Omit<Space, 'id' | 'tenant_id'>): Promise<Space>;
  updateSpace(ctx: ExecutionContext, spaceId: EntityId, input: Pick<Space, 'zoneId' | 'code' | 'category' | 'monthlyRentFcfa' | 'occupancyStatus'>): Promise<Space>;
  archiveSpace(ctx: ExecutionContext, spaceId: EntityId): Promise<Space>;
  importSpacesBatch(ctx: ExecutionContext, rows: Array<Omit<Space, 'id' | 'tenant_id'>>): Promise<{ importedCount: number }>;
  getBillingRule(ctx: ExecutionContext): Promise<BillingRule | null>;
  saveBillingRule(ctx: ExecutionContext, rule: Omit<BillingRule, 'id' | 'tenant_id'>): Promise<BillingRule>;
  getPayoutConfiguration(ctx: ExecutionContext): Promise<PayoutConfiguration | null>;
  savePayoutConfiguration(ctx: ExecutionContext, input: { provider: PayoutConfiguration['provider']; accountHolder: string; accountIdentifier: string }): Promise<PayoutConfiguration>;
  verifyPayoutConfiguration(ctx: ExecutionContext, code: string): Promise<PayoutConfiguration>;
  listTeamMembers(ctx: ExecutionContext): Promise<TeamMember[]>;
  inviteAccountant(ctx: ExecutionContext, input: { fullName: string; phone: string }): Promise<TeamMember>;
  updateTeamMemberStatus(ctx: ExecutionContext, memberId: EntityId, status: TeamMember['status']): Promise<TeamMember>;
}

/** Gestion privée des annonces, toujours limitée au tenant du contexte. */
export interface ListingManagementPort {
  listListings(ctx: ExecutionContext): Promise<Listing[]>;
  getListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing | null>;
  saveListing(
    ctx: ExecutionContext,
    listing: Omit<Listing, 'id' | 'tenant_id' | 'updatedAt'> & { id?: EntityId }
  ): Promise<Listing>;
  publishListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing>;
  withdrawListing(ctx: ExecutionContext, listingId: EntityId): Promise<Listing>;
}

/** Lecture publique en liste blanche : les méthodes ne renvoient jamais le modèle privé Listing. */
export interface PublicListingPort {
  listPublishedListings(filters?: {
    query?: string;
    city?: string;
    propertyCategory?: string;
  }): Promise<PublicListing[]>;
  getPublishedListingBySlug(slug: string): Promise<PublicListing | null>;
}

export interface OccupantLeasePort {
  listOccupants(ctx: ExecutionContext): Promise<Occupant[]>;
  listLeases(ctx: ExecutionContext): Promise<Lease[]>;
  listInstallments(ctx: ExecutionContext, leaseId?: EntityId): Promise<Installment[]>;
  createAdjustment(
    ctx: ExecutionContext,
    input: { installmentId: EntityId; type: 'CREDIT' | 'DEBIT'; amountFcfa: FcfaAmount; reason: string }
  ): Promise<Adjustment>;
}

export interface PaymentPort {
  canInitiatePayments(ctx: ExecutionContext): Promise<boolean>;
  initiatePayment(
    ctx: ExecutionContext,
    input: {
      installmentId: EntityId;
      provider: MobileMoneyProvider;
      payerPhone: string;
      /** Part du loyer à payer. Absent = tout le reste dû. */
      amountFcfa?: FcfaAmount;
      idempotencyKey: string;
      initiatedByRole: AuthSession['user']['role'];
    }
  ): Promise<PaymentIntent>;
  simulateWebhook(ctx: ExecutionContext, paymentIntentId: EntityId, outcome: WebhookOutcome): Promise<PaymentIntent>;
  listPaymentIntents(ctx: ExecutionContext, installmentId?: EntityId): Promise<PaymentIntent[]>;
  listReceipts(ctx: ExecutionContext, installmentId?: EntityId): Promise<Receipt[]>;
  getReceiptByNumber(receiptNumber: string): Promise<Receipt | null>;
  getPublicLink(token: string): Promise<{ link: PublicPaymentLink; installment: Installment; occupant: Occupant; space: Space } | null>;
}

export interface FieldAgentPort {
  getPrioritizedTour(ctx: ExecutionContext, agentUserId: EntityId): Promise<FieldTour>;
  recordVisit(ctx: ExecutionContext, visit: Omit<FieldVisit, 'id' | 'tenant_id'>): Promise<FieldVisit>;
  recordPromise(ctx: ExecutionContext, promise: Omit<PromiseToPay, 'id' | 'tenant_id' | 'status' | 'createdAt'>): Promise<PromiseToPay>;
  enqueueOfflineAction(ctx: ExecutionContext, item: Omit<OfflineSyncItem, 'id' | 'tenant_id' | 'status' | 'conflictReason' | 'createdAt' | 'syncedAt'>): Promise<OfflineSyncItem>;
  listSyncQueue(ctx: ExecutionContext): Promise<OfflineSyncItem[]>;
  flushSyncQueue(ctx: ExecutionContext): Promise<{ synced: number; autoResolved: number; conflicts: number }>;
  resolveConflict(ctx: ExecutionContext, queueItemId: string, resolution: 'DISCARD' | 'FORCE_RETRY'): Promise<void>;
}

export interface IncidentPort {
  listIncidents(ctx: ExecutionContext): Promise<Incident[]>;
  createIncident(
    ctx: ExecutionContext,
    input: Omit<Incident, 'id' | 'tenant_id' | 'status' | 'createdAt' | 'mediaBlobId'>,
    compressedPhoto?: Blob
  ): Promise<Incident>;
  updateIncidentStatus(ctx: ExecutionContext, incidentId: EntityId, status: Incident['status']): Promise<Incident>;
  getMediaBlob?(ctx: ExecutionContext, mediaBlobId: string): Promise<Blob | null>;
}

export interface AuditPort {
  append(entry: Omit<AuditLogEntry, 'id' | 'sequence' | 'prevHash' | 'hash' | 'timestamp'>): Promise<AuditLogEntry>;
  listByTenant(tenantId: TenantId | 'PLATFORM'): Promise<AuditLogEntry[]>;
  verifyChainIntegrity(tenantId: TenantId | 'PLATFORM'): Promise<{ valid: boolean; brokenAtSequence?: number }>;
}

export interface SupportAuditContext {
  grant: SupportGrant | null;
}
