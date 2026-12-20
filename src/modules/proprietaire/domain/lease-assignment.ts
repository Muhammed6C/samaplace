import type { Lease, Occupant, Space, SupportedLocale, TenantId } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext } from '@core/persistence/tenant-guard';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';

export interface SiteAssignmentMeta {
  address: string;
  managerName: string;
  managerPhone: string;
}

const SITE_META_STORAGE_PREFIX = 'samaplace:proprietaire:site-meta:v1:';

function getSiteMetaKey(tenantId: TenantId): string {
  return `${SITE_META_STORAGE_PREFIX}${tenantId}`;
}

export function loadSiteMetaMap(tenantId: TenantId): Record<string, SiteAssignmentMeta> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getSiteMetaKey(tenantId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SiteAssignmentMeta>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSiteMeta(tenantId: TenantId, siteId: string, meta: SiteAssignmentMeta): void {
  if (typeof window === 'undefined') return;
  const current = loadSiteMetaMap(tenantId);
  const cleaned: SiteAssignmentMeta = {
    address: meta.address.trim(),
    managerName: meta.managerName.trim(),
    managerPhone: meta.managerPhone.trim(),
  };
  if (!cleaned.address && !cleaned.managerName && !cleaned.managerPhone) {
    delete current[siteId];
  } else {
    current[siteId] = cleaned;
  }
  try {
    window.localStorage.setItem(getSiteMetaKey(tenantId), JSON.stringify(current));
  } catch {
    // Ignore storage quota errors in sandbox mode
  }
}

export interface AssignSpaceLeaseInput {
  space: Space;
  fullName: string;
  phone: string;
  nationalId: string;
  activity: string;
  preferredLocale: SupportedLocale;
  startDate: string;
  monthlyRentFcfa: number;
}

export interface AssignSpaceLeaseResult {
  occupant: Occupant;
  lease: Lease;
  space: Space;
}

/**
 * Crée un occupant et un bail actif pour un local disponible, puis passe le local en `OCCUPIED`.
 */
export async function assignOccupantToSpace(
  ctx: ExecutionContext,
  setupPort: SetupPort,
  input: AssignSpaceLeaseInput
): Promise<AssignSpaceLeaseResult> {
  const tenantId = assertWritableContext(ctx, 'assignation locataire');
  await simulateNetworkLatency();

  const fullName = input.fullName.trim();
  const phone = input.phone.trim();
  const nationalId = input.nationalId.trim();
  const activity = input.activity.trim();
  const startDate = input.startDate.trim();
  const monthlyRentFcfa = Math.round(input.monthlyRentFcfa);

  if (!fullName || !phone || !nationalId || !activity || !startDate || monthlyRentFcfa <= 0) {
    throw new Error('ASSIGN_VALIDATION_ERROR');
  }

  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const occupant: Occupant = {
    id: `occ_${suffix}`,
    tenant_id: tenantId,
    fullName,
    phone,
    nationalId,
    activity,
    preferredLocale: input.preferredLocale,
  };

  const lease: Lease = {
    id: `lease_${suffix}`,
    tenant_id: tenantId,
    occupantId: occupant.id,
    spaceId: input.space.id,
    monthlyRentFcfa,
    startDate,
    endDate: null,
    status: 'ACTIVE',
    version: 1,
  };

  await db.occupants.add(occupant);
  await db.leases.add(lease);

  const updatedSpace = await setupPort.updateSpace(ctx, input.space.id, {
    zoneId: input.space.zoneId,
    code: input.space.code,
    category: input.space.category,
    occupancyStatus: 'OCCUPIED',
    monthlyRentFcfa,
  });

  await auditService.append({
    tenant_id: tenantId,
    actorUserId: ctx.actorUserId,
    actorRole: 'INSTITUTION_ADMIN',
    supportGrantId: ctx.supportGrantId,
    action: 'OCCUPANT_LEASE_ASSIGNED',
    entityType: 'Lease',
    entityId: lease.id,
    beforeSummary: `space=${input.space.code} (AVAILABLE)`,
    afterSummary: `occupant=${occupant.fullName}, rent=${monthlyRentFcfa}`,
  });

  return { occupant, lease, space: updatedSpace };
}
