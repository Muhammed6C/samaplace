import type { AuditLogEntry, TenantId } from '@core/contracts/domain-types';
import type { AuditPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';

function computeSimpleHash(payload: string): string {
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Journal d'audit append-only avec chaînage d'intégrité par tenant.
 */
export class LocalAuditService implements AuditPort {
  async append(
    entry: Omit<AuditLogEntry, 'id' | 'sequence' | 'prevHash' | 'hash' | 'timestamp'>
  ): Promise<AuditLogEntry> {
    const existing = await db.auditLogs
      .where('tenant_id')
      .equals(entry.tenant_id)
      .sortBy('sequence');

    const last = existing[existing.length - 1];
    const sequence = last ? last.sequence + 1 : 1;
    const prevHash = last ? last.hash : 'GENESIS';
    const timestamp = new Date().toISOString();
    const rawBody = JSON.stringify({
      sequence,
      prevHash,
      timestamp,
      tenant_id: entry.tenant_id,
      actorUserId: entry.actorUserId,
      supportGrantId: entry.supportGrantId,
      action: entry.action,
      entityId: entry.entityId,
    });

    const record: AuditLogEntry = {
      ...entry,
      id: `aud_${entry.tenant_id}_${sequence}`,
      sequence,
      prevHash,
      hash: computeSimpleHash(rawBody),
      timestamp,
    };

    await db.auditLogs.add(record);
    return record;
  }

  async listByTenant(tenantId: TenantId | 'PLATFORM'): Promise<AuditLogEntry[]> {
    return db.auditLogs.where('tenant_id').equals(tenantId).reverse().sortBy('sequence');
  }

  async verifyChainIntegrity(
    tenantId: TenantId | 'PLATFORM'
  ): Promise<{ valid: boolean; brokenAtSequence?: number }> {
    const entries = await db.auditLogs.where('tenant_id').equals(tenantId).sortBy('sequence');
    let expectedPrev = 'GENESIS';
    for (const item of entries) {
      if (item.prevHash !== expectedPrev) {
        return { valid: false, brokenAtSequence: item.sequence };
      }
      expectedPrev = item.hash;
    }
    return { valid: true };
  }
}

export const auditService = new LocalAuditService();
