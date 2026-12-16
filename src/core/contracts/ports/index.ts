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
  OfflineSyncItem,
  PaymentIntent,
  PromiseToPay,
  PublicPaymentLink,
  Receipt,
  Site,
  Space,
  SupportGrant,
  Tenant,
  TenantId,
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
  getTenantBySlug(slug: string): Promise<Tenant | null>;
  createTenant(input: Omit<Tenant, 'id' | 'createdAt'>): Promise<Tenant>;
  updateTenantModules(tenantId: TenantId, modules: Tenant['enabledModules']): Promise<Tenant>;
  listUsers(tenantId: TenantId | null): Promise<User[]>;
}

export interface SetupPort {
  listSites(ctx: ExecutionContext): Promise<Site[]>;
  listZones(ctx: ExecutionContext): Promise<Zone[]>;
  listSpaces(ctx: ExecutionContext): Promise<Space[]>;
  createSpace(ctx: ExecutionContext, input: Omit<Space, 'id' | 'tenant_id'>): Promise<Space>;
  importSpacesBatch(ctx: ExecutionContext, rows: Array<Omit<Space, 'id' | 'tenant_id'>>): Promise<{ importedCount: number }>;
  getBillingRule(ctx: ExecutionContext): Promise<BillingRule | null>;
  saveBillingRule(ctx: ExecutionContext, rule: Omit<BillingRule, 'id' | 'tenant_id'>): Promise<BillingRule>;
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
  initiatePayment(
    ctx: ExecutionContext,
    input: {
      installmentId: EntityId;
      provider: MobileMoneyProvider;
      payerPhone: string;
      idempotencyKey: string;
      initiatedByRole: AuthSession['user']['role'];
    }
  ): Promise<PaymentIntent>;
  simulateWebhook(ctx: ExecutionContext, paymentIntentId: EntityId, outcome: WebhookOutcome): Promise<PaymentIntent>;
  listPaymentIntents(ctx: ExecutionContext, installmentId?: EntityId): Promise<PaymentIntent[]>;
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
}

export interface AuditPort {
  append(entry: Omit<AuditLogEntry, 'id' | 'sequence' | 'prevHash' | 'hash' | 'timestamp'>): Promise<AuditLogEntry>;
  listByTenant(tenantId: TenantId | 'PLATFORM'): Promise<AuditLogEntry[]>;
  verifyChainIntegrity(tenantId: TenantId | 'PLATFORM'): Promise<{ valid: boolean; brokenAtSequence?: number }>;
}

export interface SupportAuditContext {
  grant: SupportGrant | null;
}
