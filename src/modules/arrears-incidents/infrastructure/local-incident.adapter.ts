import type { EntityId, Incident, MediaBlobRecord } from '@core/contracts/domain-types';
import type { ExecutionContext, IncidentPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { simulateNetworkLatency } from '@core/sandbox';

export class LocalIncidentAdapter implements IncidentPort {
  async listIncidents(ctx: ExecutionContext): Promise<Incident[]> {
    const tenantId = requireTenantId(ctx);
    return db.incidents.where('tenant_id').equals(tenantId).toArray();
  }

  async createIncident(
    ctx: ExecutionContext,
    input: Omit<Incident, 'id' | 'tenant_id' | 'status' | 'createdAt' | 'mediaBlobId'>,
    compressedPhoto?: Blob
  ): Promise<Incident> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création signalement');

    let mediaBlobId: string | null = null;
    if (compressedPhoto) {
      mediaBlobId = `med_${Date.now()}`;
      const mediaRecord: MediaBlobRecord = {
        id: mediaBlobId,
        tenant_id: tenantId,
        mimeType: compressedPhoto.type || 'image/jpeg',
        byteSize: compressedPhoto.size,
        blob: compressedPhoto,
        createdAt: new Date().toISOString(),
      };
      await db.mediaBlobs.add(mediaRecord);
    }

    const incident: Incident = {
      ...input,
      id: `inc_${Date.now()}`,
      tenant_id: tenantId,
      mediaBlobId,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    await db.incidents.add(incident);
    return incident;
  }

  async updateIncidentStatus(
    ctx: ExecutionContext,
    incidentId: EntityId,
    status: Incident['status']
  ): Promise<Incident> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'mise à jour signalement');
    const existing = await db.incidents.get(incidentId);
    if (!existing || existing.tenant_id !== tenantId) {
      throw new Error('Signalement introuvable.');
    }
    await db.incidents.update(incidentId, { status });
    return { ...existing, status };
  }

  async getMediaBlob(ctx: ExecutionContext, mediaBlobId: string): Promise<Blob | null> {
    const tenantId = requireTenantId(ctx);
    const record = await db.mediaBlobs.get(mediaBlobId);
    if (!record || record.tenant_id !== tenantId) return null;
    return record.blob;
  }
}

export const localIncidentAdapter = new LocalIncidentAdapter();
