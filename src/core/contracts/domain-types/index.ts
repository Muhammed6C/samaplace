/**
 * Types canoniques partagés entre tous les modules de SamaPlace (Lot L1).
 * Toute modification doit faire l'objet d'une revue croisée d'équipe.
 */

export type SupportedLocale = 'fr' | 'wo';

export type TenantId = string;
export type EntityId = string;

/** Montant strictement entier en Francs CFA (aucun flottant autorisé dans le domaine). */
export type FcfaAmount = number;

export type UserRole =
  | 'SAMAPLACE_ADMIN'
  | 'INSTITUTION_ADMIN'
  | 'DECIDER'
  | 'FIELD_AGENT'
  | 'OCCUPANT';

export type ModuleCode =
  | 'saas-console'
  | 'institution-setup'
  | 'occupants-leases'
  | 'payments-receipts'
  | 'field-agent'
  | 'arrears-incidents'
  | 'analytics-reconciliation'
  | 'public-listings';

export type RouteSpace = 'public' | 'public-lite' | 'saas' | 'backoffice' | 'field' | 'portal';

export type PermissionAction =
  | 'tenant:manage'
  | 'support:impersonate_readonly'
  | 'setup:write'
  | 'setup:read'
  | 'leases:write'
  | 'leases:read'
  | 'adjustments:create'
  | 'payments:initiate'
  | 'payments:read'
  | 'reconciliation:write'
  | 'field:tour_execute'
  | 'incidents:create'
  | 'incidents:manage'
  | 'analytics:read';

export interface Tenant {
  id: TenantId;
  slug: string;
  name: string;
  /** Région ou localité du client, lorsqu’elle est connue. */
  region?: string;
  type: 'MARKET' | 'CAMPUS' | 'MALL' | 'AGENCY' | 'MUNICIPALITY';
  status: 'ACTIVE' | 'SUSPENDED';
  plan: 'STARTER' | 'PRO' | 'ENTERPRISE';
  maxSpacesQuota: number;
  maxAgentsQuota: number;
  enabledModules: ModuleCode[];
  createdAt: string;
}

/** Offre proposée à la souscription. priceFcfa reste un montant entier, sans paiement en phase 1. */
export interface SubscriptionPlan {
  id: EntityId;
  name: string;
  description: string;
  priceFcfa: FcfaAmount;
  billingPeriod: 'MONTHLY' | 'YEARLY';
  limits: {
    maxSpaces: number;
    maxUsers: number;
  };
  features: string[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

/** Politique globale de l'essai gratuit configurée par l'Administrateur SaaS. */
export interface TrialPolicy {
  id: 'platform-default';
  enabled: boolean;
  durationDays: number;
  defaultPlanId: EntityId | null;
  enabledFeatures: string[];
  updatedAt: string;
}

/** État de souscription distinct de l'état opérationnel du tenant. */
export interface TenantSubscription {
  id: EntityId;
  tenant_id: TenantId;
  planId: EntityId;
  status: 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';
  previousStatus?: 'TRIAL' | 'ACTIVE' | 'EXPIRED' | null;
  startsAt: string;
  endsAt: string | null;
  createdAt: string;
  history?: TenantSubscriptionEvent[];
}

export interface TenantSubscriptionEvent {
  id: EntityId;
  type: 'TRIAL_STARTED' | 'ACTIVATED' | 'PLAN_CHANGED' | 'SUSPENDED' | 'REACTIVATED';
  createdAt: string;
  fromPlanId?: EntityId;
  toPlanId?: EntityId;
  reason?: string;
}

export interface User {
  id: EntityId;
  phone: string;
  fullName: string;
  role: UserRole;
  tenantId: TenantId | null;
  preferredLocale: SupportedLocale;
  status: 'ACTIVE' | 'DISABLED';
}

export interface SupportGrant {
  grantId: string;
  superAdminUserId: EntityId;
  targetTenantId: TenantId;
  reason: string;
  readOnly: true;
  expiresAt: string;
  createdAt: string;
}

export interface AuthSession {
  sessionId: string;
  user: User;
  activeTenantId: TenantId | null;
  supportGrant: SupportGrant | null;
  readOnlyMode: boolean;
  authenticatedVia: 'PASSWORD' | 'OTP_SMS';
  expiresAt: string;
}

export interface Site {
  id: EntityId;
  tenant_id: TenantId;
  name: string;
  city: string;
  archivedAt?: string | null;
}

export interface Zone {
  id: EntityId;
  tenant_id: TenantId;
  siteId: EntityId;
  name: string;
  archivedAt?: string | null;
}

export interface Space {
  id: EntityId;
  tenant_id: TenantId;
  zoneId: EntityId;
  code: string;
  category: string;
  monthlyRentFcfa: FcfaAmount;
  occupancyStatus: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';
  archivedAt?: string | null;
}

/** Historique immuable des changements du loyer de référence d'un local. */
export interface SpacePriceHistoryEntry {
  id: EntityId;
  tenant_id: TenantId;
  spaceId: EntityId;
  monthlyRentFcfa: FcfaAmount;
  effectiveAt: string;
  recordedAt: string;
}

/** Annonce privée du propriétaire, rattachée à un local du même espace. */
export interface Listing {
  id: EntityId;
  tenant_id: TenantId;
  propertyId: EntityId;
  slug: string;
  title: string;
  description: string;
  propertyCategory: string;
  monthlyRentFcfa: FcfaAmount;
  publicCity: string;
  publicArea: string;
  features: string[];
  photos: string[];
  contactMethod: 'PHONE' | 'WHATSAPP';
  publicContact: string;
  availability: 'AVAILABLE' | 'UNAVAILABLE';
  status: 'DRAFT' | 'PUBLISHED' | 'WITHDRAWN';
  publishedAt: string | null;
  updatedAt: string;
}

/** Projection explicitement publique : aucun identifiant tenant ou local n'est exposé. */
export interface PublicListing {
  slug: string;
  title: string;
  description: string;
  propertyCategory: string;
  monthlyRentFcfa: FcfaAmount;
  publicCity: string;
  publicArea: string;
  features: string[];
  photos: string[];
  contactMethod: 'PHONE' | 'WHATSAPP';
  publicContact: string;
  availability: 'AVAILABLE' | 'UNAVAILABLE';
  publishedAt: string;
}

export interface BillingRule {
  id: EntityId;
  tenant_id: TenantId;
  periodicity: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  dueDayOfMonth: number;
  gracePeriodDays?: number;
  prorataMode: 'EXACT_DAYS_CEIL' | 'NONE';
  aggregatorFeePercentBp: number; // Points de base (ex: 100 = 1.00%)
  latePenaltyPercentBp: number;
}

/** Compte d'encaissement simulé : seul le suffixe du compte est conservé localement. */
export interface PayoutConfiguration {
  id: EntityId;
  tenant_id: TenantId;
  provider: MobileMoneyProvider | 'BANK';
  accountHolder: string;
  accountLast4: string;
  status: 'PENDING_VERIFICATION' | 'VERIFIED';
  updatedAt: string;
  verifiedAt: string | null;
}

/** Invitation d’équipe prototype, sans ouverture de session avant activation. */
export interface TeamMember {
  id: EntityId;
  tenant_id: TenantId;
  fullName: string;
  phone: string;
  role: 'ACCOUNTANT';
  status: 'INVITED' | 'ACTIVE' | 'REVOKED';
  createdAt: string;
  updatedAt: string;
}

export interface Occupant {
  id: EntityId;
  tenant_id: TenantId;
  fullName: string;
  phone: string;
  nationalId: string;
  activity: string;
  preferredLocale: SupportedLocale;
}

export interface Lease {
  id: EntityId;
  tenant_id: TenantId;
  occupantId: EntityId;
  spaceId: EntityId;
  monthlyRentFcfa: FcfaAmount;
  startDate: string;
  endDate: string | null;
  status: 'ACTIVE' | 'TERMINATED';
  version: number;
}

export interface Installment {
  id: EntityId;
  tenant_id: TenantId;
  leaseId: EntityId;
  periodLabel: string;
  dueDate: string;
  dueAmountFcfa: FcfaAmount;
  paidAmountFcfa: FcfaAmount;
  adjustedAmountFcfa: FcfaAmount;
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';
  version: number;
}

export interface Adjustment {
  id: EntityId;
  tenant_id: TenantId;
  installmentId: EntityId;
  type: 'CREDIT' | 'DEBIT';
  amountFcfa: FcfaAmount;
  reason: string;
  createdByUserId: EntityId;
  createdAt: string;
}

export type MobileMoneyProvider = 'WAVE' | 'ORANGE_MONEY' | 'FREE_MONEY';
export type PaymentIntentStatus = 'INITIATED' | 'PENDING_24H' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED_DUPLICATE';
export type WebhookOutcome = 'SUCCESS' | 'FAILED' | 'PENDING_24H';

export interface PaymentIntent {
  id: EntityId;
  tenant_id: TenantId;
  installmentId: EntityId;
  idempotencyKey: string;
  provider: MobileMoneyProvider;
  principalFcfa: FcfaAmount;
  feeFcfa: FcfaAmount;
  totalChargedFcfa: FcfaAmount;
  payerPhone: string;
  initiatedByRole: UserRole;
  status: PaymentIntentStatus;
  externalTxRef: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Receipt {
  id: EntityId;
  tenant_id: TenantId;
  receiptNumber: string;
  paymentIntentId: EntityId;
  installmentId: EntityId;
  occupantName: string;
  spaceCode: string;
  amountPaidFcfa: FcfaAmount;
  feeFcfa: FcfaAmount;
  verificationHash: string;
  issuedAt: string;
}

export interface PublicPaymentLink {
  token: string;
  tenant_id: TenantId;
  installmentId: EntityId;
  occupantId: EntityId;
  expiresAt: string;
}

export interface FieldTour {
  id: EntityId;
  tenant_id: TenantId;
  agentUserId: EntityId;
  tourDate: string;
  installmentIdsOrdered: EntityId[];
}

export interface FieldVisit {
  id: EntityId;
  tenant_id: TenantId;
  agentUserId: EntityId;
  occupantId: EntityId;
  leaseId: EntityId;
  observation: string;
  visitedAt: string;
}

export interface PromiseToPay {
  id: EntityId;
  tenant_id: TenantId;
  installmentId: EntityId;
  agentUserId: EntityId;
  promisedAmountFcfa: FcfaAmount;
  promisedDate: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'FULFILLED';
  createdAt: string;
}

export interface Incident {
  id: EntityId;
  tenant_id: TenantId;
  spaceId: EntityId;
  reporterUserId: EntityId;
  category: 'INFRASTRUCTURE' | 'SECURITY' | 'CLEANING' | 'DISPUTE';
  description: string;
  mediaBlobId: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface MediaBlobRecord {
  id: string;
  tenant_id: TenantId;
  mimeType: string;
  byteSize: number;
  blob: Blob;
  createdAt: string;
}

export type OfflineActionType =
  | 'RECORD_VISIT'
  | 'RECORD_PROMISE'
  | 'ASSISTED_PAYMENT_REQUEST'
  | 'CREATE_INCIDENT';

export type OfflineSyncStatus = 'PENDING' | 'SYNCING' | 'SYNCED' | 'CONFLICT' | 'AUTO_RESOLVED';

export interface OfflineSyncItem {
  id: string;
  tenant_id: TenantId;
  agentUserId: EntityId;
  actionType: OfflineActionType;
  targetEntityId: EntityId;
  expectedVersion: number;
  idempotencyKey: string;
  payloadJson: string;
  status: OfflineSyncStatus;
  conflictReason: string | null;
  createdAt: string;
  syncedAt: string | null;
}

export interface AuditLogEntry {
  id: string;
  sequence: number;
  tenant_id: TenantId | 'PLATFORM';
  actorUserId: EntityId;
  actorRole: UserRole;
  supportGrantId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  beforeSummary: string | null;
  afterSummary: string | null;
  prevHash: string;
  hash: string;
  timestamp: string;
}

export interface RouteDescriptor {
  path: string;
  space: RouteSpace;
  requiredModule?: ModuleCode;
  allowedRoles?: UserRole[];
  requiredPermission?: PermissionAction;
  offlineCapable?: boolean;
  isPublic?: boolean;
  labelKey: string;
}

export interface ModuleManifest {
  code: ModuleCode | 'auth';
  ownerDev: string;
  routes: RouteDescriptor[];
}
