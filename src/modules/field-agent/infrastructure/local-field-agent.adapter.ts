import type {
  EntityId,
  FieldTour,
  FieldVisit,
  OfflineSyncItem,
  PromiseToPay,
} from '@core/contracts/domain-types';
import type { ExecutionContext, FieldAgentPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { isEffectivelyOnline } from '@core/sandbox';
import { prioritizeInstallmentsForTour } from '@modules/field-agent/domain/tour-prioritizer';
import { domainEventBus } from '@core/contracts/events';

export class LocalFieldAgentAdapter implements FieldAgentPort {
  async getPrioritizedTour(ctx: ExecutionContext, agentUserId: EntityId): Promise<FieldTour> {
    const tenantId = requireTenantId(ctx);
    const installments = await db.installments.where('tenant_id').equals(tenantId).toArray();
    const ordered = prioritizeInstallmentsForTour(installments);
    return {
      id: `tour_${tenantId}_${new Date().toISOString().slice(0, 10)}`,
      tenant_id: tenantId,
      agentUserId,
      tourDate: new Date().toISOString().slice(0, 10),
      installmentIdsOrdered: ordered.map((i) => i.id),
    };
  }

  async recordVisit(ctx: ExecutionContext, visit: Omit<FieldVisit, 'id' | 'tenant_id'>): Promise<FieldVisit> {
    const tenantId = assertWritableContext(ctx, 'enregistrement constat visite');
    const record: FieldVisit = { ...visit, id: `vis_${Date.now()}`, tenant_id: tenantId };
    await db.fieldVisits.add(record);
    return record;
  }

  async recordPromise(
    ctx: ExecutionContext,
    promise: Omit<PromiseToPay, 'id' | 'tenant_id' | 'status' | 'createdAt'>
  ): Promise<PromiseToPay> {
    const tenantId = assertWritableContext(ctx, 'enregistrement promesse paiement');
    const activeExisting = await db.promisesToPay
      .where('installmentId')
      .equals(promise.installmentId)
      .filter((p) => p.tenant_id === tenantId && p.status === 'ACTIVE')
      .toArray();

    for (const prev of activeExisting) {
      await db.promisesToPay.update(prev.id, { status: 'ARCHIVED' });
    }

    const record: PromiseToPay = {
      ...promise,
      id: `prom_${Date.now()}`,
      tenant_id: tenantId,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    await db.promisesToPay.add(record);
    return record;
  }

  async enqueueOfflineAction(
    ctx: ExecutionContext,
    item: Omit<OfflineSyncItem, 'id' | 'tenant_id' | 'status' | 'conflictReason' | 'createdAt' | 'syncedAt'>
  ): Promise<OfflineSyncItem> {
    const tenantId = assertWritableContext(ctx, 'mise en file hors-ligne');
    const queued: OfflineSyncItem = {
      ...item,
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tenant_id: tenantId,
      status: 'PENDING',
      conflictReason: null,
      createdAt: new Date().toISOString(),
      syncedAt: null,
    };
    await db.offlineSyncQueue.add(queued);
    return queued;
  }

  async listSyncQueue(ctx: ExecutionContext): Promise<OfflineSyncItem[]> {
    const tenantId = requireTenantId(ctx);
    return db.offlineSyncQueue.where('tenant_id').equals(tenantId).sortBy('createdAt');
  }

  async flushSyncQueue(
    ctx: ExecutionContext
  ): Promise<{ synced: number; autoResolved: number; conflicts: number }> {
    const tenantId = assertWritableContext(ctx, 'synchronisation file agent');
    if (!isEffectivelyOnline()) {
      throw new Error('Réseau indisponible : synchronisation reportée.');
    }

    const pending = await db.offlineSyncQueue
      .where('tenant_id')
      .equals(tenantId)
      .filter((item) => item.status === 'PENDING')
      .sortBy('createdAt');

    let synced = 0;
    let autoResolved = 0;
    let conflicts = 0;

    for (const item of pending) {
      if (item.actionType === 'ASSISTED_PAYMENT_REQUEST') {
        const inst = await db.installments.get(item.targetEntityId);
        if (inst && inst.status === 'PAID') {
          await db.offlineSyncQueue.update(item.id, {
            status: 'AUTO_RESOLVED',
            conflictReason: 'Échéance déjà soldée entre-temps : doublon évité.',
            syncedAt: new Date().toISOString(),
          });
          autoResolved += 1;
          continue;
        }
      }

      const instCheck = await db.installments.get(item.targetEntityId);
      if (instCheck && instCheck.version > item.expectedVersion && item.actionType !== 'RECORD_VISIT') {
        await db.offlineSyncQueue.update(item.id, {
          status: 'CONFLICT',
          conflictReason: `Version serveur divergente (attendue v${item.expectedVersion}, actuelle v${instCheck.version}).`,
        });
        conflicts += 1;
        continue;
      }

      await db.offlineSyncQueue.update(item.id, {
        status: 'SYNCED',
        syncedAt: new Date().toISOString(),
      });
      synced += 1;
    }

    domainEventBus.publish({
      type: 'OFFLINE_SYNC_COMPLETED',
      tenantId,
      syncedCount: synced,
      conflictCount: conflicts,
    });

    return { synced, autoResolved, conflicts };
  }

  async resolveConflict(
    ctx: ExecutionContext,
    queueItemId: string,
    resolution: 'DISCARD' | 'FORCE_RETRY'
  ): Promise<void> {
    assertWritableContext(ctx, 'arbitrage conflit hors-ligne');
    if (resolution === 'DISCARD') {
      await db.offlineSyncQueue.delete(queueItemId);
      return;
    }
    await db.offlineSyncQueue.update(queueItemId, { status: 'PENDING', conflictReason: null });
  }
}

export const localFieldAgentAdapter = new LocalFieldAgentAdapter();
