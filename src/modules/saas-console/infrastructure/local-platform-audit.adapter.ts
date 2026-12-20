import type { PlatformAuditDomain, PlatformAuditEvent, PlatformAuditFilter } from '@core/contracts/domain-types';
import type { PlatformAuditPort } from '@core/contracts/ports';
import { auditService } from '@core/audit';
import { assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { localPrefs } from '@core/persistence/local-storage';

const SECRET_FIELD = /secret|password|passcode|token|otp|authorization|accountNumber|cardNumber/i;
function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, SECRET_FIELD.test(key) ? '[masqué]' : redact(item)]));
  return value;
}
function safeSummary(value: string | null): string | null {
  if (!value) return null;
  try { return JSON.stringify(redact(JSON.parse(value))) ?? null; }
  catch { return value.replace(/(secret|password|token|otp|authorization)\s*[:=]\s*[^,;\s]+/gi, '$1=[masqué]'); }
}

function domainFor(entityType: string, action: string): PlatformAuditDomain {
  if (/Account/i.test(entityType) || /ACCOUNT/i.test(action)) return 'ACCOUNTS';
  if (/Role/i.test(entityType) || /ROLE/i.test(action)) return 'ROLES';
  if (/Promotion|Promo/i.test(entityType) || /PROMO/i.test(action)) return 'PROMOTIONS';
  if (/Payment/i.test(entityType) || /PAYMENT/i.test(action)) return 'PAYMENTS';
  if (/Subscription|Plan|Trial/i.test(entityType) || /SUBSCRIPTION|PLAN/i.test(action)) return 'SUBSCRIPTIONS';
  if (/Tenant|Client/i.test(entityType) || /TENANT|CLIENT/i.test(action)) return 'CLIENTS';
  if (/Auth|Login|Session/i.test(entityType) || /AUTH|LOGIN|SESSION/i.test(action)) return 'AUTH';
  return 'SETTINGS';
}

function mapEvent(entry: Awaited<ReturnType<typeof auditService.listByTenant>>[number]): PlatformAuditEvent {
  let metadata: { result?: 'SUCCESS' | 'FAILURE'; reason?: string | null; summary?: string | null } = {};
  try { metadata = JSON.parse(entry.afterSummary ?? '{}') as typeof metadata; } catch { metadata = {}; }
  return {
    id: entry.id,
    actorUserId: entry.actorUserId,
    actorRole: entry.actorRole,
    domain: domainFor(entry.entityType, entry.action),
    action: entry.action,
    targetId: entry.entityId || null,
    result: metadata.result ?? 'SUCCESS',
    reason: metadata.reason ?? null,
    beforeSummary: safeSummary(entry.beforeSummary),
    afterSummary: safeSummary(metadata.summary ?? entry.afterSummary),
    occurredAt: entry.timestamp,
  };
}

export class LocalPlatformAuditAdapter implements PlatformAuditPort {
  async listPlatformAuditEvents(filter: PlatformAuditFilter = {}): Promise<PlatformAuditEvent[]> {
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'audit:read');
    let events = (await auditService.listByTenant('PLATFORM')).map(mapEvent);
    if (filter.from) events = events.filter((event) => event.occurredAt >= filter.from!);
    if (filter.to) events = events.filter((event) => event.occurredAt < filter.to!);
    if (filter.actorUserId) events = events.filter((event) => event.actorUserId === filter.actorUserId);
    if (filter.domain) events = events.filter((event) => event.domain === filter.domain);
    if (filter.action) events = events.filter((event) => event.action.toLocaleLowerCase('fr').includes(filter.action!.toLocaleLowerCase('fr')));
    if (filter.targetId) events = events.filter((event) => event.targetId === filter.targetId);
    if (filter.result) events = events.filter((event) => event.result === filter.result);
    const pageSize = Math.min(100, Math.max(1, Math.trunc(filter.pageSize ?? 25)));
    const page = Math.max(1, Math.trunc(filter.page ?? 1));
    return events.slice((page - 1) * pageSize, page * pageSize);
  }

  async appendPlatformAuditEvent(input: Omit<PlatformAuditEvent, 'id' | 'occurredAt'>): Promise<PlatformAuditEvent> {
    const entry = await auditService.append({
      tenant_id: 'PLATFORM', actorUserId: input.actorUserId, actorRole: input.actorRole, supportGrantId: null,
      action: input.action, entityType: input.domain, entityId: input.targetId ?? '',
      beforeSummary: safeSummary(input.beforeSummary),
      afterSummary: JSON.stringify({ summary: safeSummary(input.afterSummary), reason: input.reason ? safeSummary(input.reason) : null, result: input.result }),
    });
    return mapEvent(entry);
  }
}

export const localPlatformAuditAdapter = new LocalPlatformAuditAdapter();
