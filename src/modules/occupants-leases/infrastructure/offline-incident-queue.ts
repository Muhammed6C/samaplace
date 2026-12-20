import type { Incident, OfflineSyncItem } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { localIncidentAdapter } from '@modules/arrears-incidents/infrastructure/local-incident.adapter';

export interface OfflineIncidentPayload {
  spaceId: string;
  reporterUserId: string;
  category: Incident['category'];
  description: string;
  mediaBlobId?: string;
}

export async function enqueueOfflineIncident(
  ctx: ExecutionContext,
  input: {
    spaceId: string;
    reporterUserId: string;
    category: Incident['category'];
    description: string;
  },
  compressedPhoto?: Blob,
): Promise<OfflineSyncItem> {
  const tenantId = ctx.tenantId ?? '';
  let mediaBlobId: string | undefined;

  if (compressedPhoto && tenantId) {
    mediaBlobId = `blob_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    await db.mediaBlobs.add({
      id: mediaBlobId,
      tenant_id: tenantId,
      mimeType: compressedPhoto.type || 'image/jpeg',
      byteSize: compressedPhoto.size,
      blob: compressedPhoto,
      createdAt: new Date().toISOString(),
    });
  }

  const payload: OfflineIncidentPayload = {
    spaceId: input.spaceId,
    reporterUserId: input.reporterUserId,
    category: input.category,
    description: input.description,
    mediaBlobId,
  };

  const item: OfflineSyncItem = {
    id: `sync_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    tenant_id: tenantId,
    agentUserId: ctx.actorUserId,
    actionType: 'CREATE_INCIDENT',
    targetEntityId: input.spaceId,
    expectedVersion: 0,
    payloadJson: JSON.stringify(payload),
    idempotencyKey: `inc_${ctx.actorUserId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    status: 'PENDING',
    conflictReason: null,
    createdAt: new Date().toISOString(),
    syncedAt: null,
  };

  await db.offlineSyncQueue.add(item);
  return item;
}

export async function listPendingOfflineIncidents(
  actorUserId: string,
  tenantId: string | null,
): Promise<OfflineSyncItem[]> {
  if (!tenantId) return [];
  const all = await db.offlineSyncQueue
    .where('tenant_id')
    .equals(tenantId)
    .toArray();
  return all.filter(
    (item) =>
      item.actionType === 'CREATE_INCIDENT' &&
      item.agentUserId === actorUserId &&
      (item.status === 'PENDING' || item.status === 'SYNCING'),
  );
}

export async function flushOfflineIncidents(ctx: ExecutionContext): Promise<number> {
  if (!ctx.tenantId || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return 0;
  }

  const pending = await listPendingOfflineIncidents(ctx.actorUserId, ctx.tenantId);
  let syncedCount = 0;

  for (const item of pending) {
    if (item.status !== 'PENDING') continue;

    await db.offlineSyncQueue.update(item.id, { status: 'SYNCING' });

    try {
      const payload = JSON.parse(item.payloadJson) as OfflineIncidentPayload;
      let photoBlob: Blob | undefined;
      if (payload.mediaBlobId) {
        const record = await db.mediaBlobs.get(payload.mediaBlobId);
        photoBlob = record?.blob;
      }

      await localIncidentAdapter.createIncident(
        ctx,
        {
          spaceId: payload.spaceId,
          reporterUserId: payload.reporterUserId,
          category: payload.category,
          description: payload.description,
        },
        photoBlob,
      );

      await db.offlineSyncQueue.update(item.id, { status: 'SYNCED' });
      syncedCount += 1;
    } catch {
      await db.offlineSyncQueue.update(item.id, { status: 'PENDING' });
    }
  }

  return syncedCount;
}
