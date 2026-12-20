import type { Lease, Occupant, Space, SupportedLocale, TenantId } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext } from '@core/persistence/tenant-guard';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';

export interface SpaceInviteUsage {
  id: string;
  occupantName: string;
  phone: string;
  usedAt: string;
  status: 'ATTACHED' | 'PENDING';
}

export interface SpaceInviteState {
  code: string;
  active: boolean;
  createdAt: string;
  renewedAt: string | null;
  usages: SpaceInviteUsage[];
}

export interface SpecialRentNote {
  leaseId: string;
  spaceId: string;
  referenceRentFcfa: number;
  specialRentFcfa: number;
  reason: string;
  createdAt: string;
}

const INVITE_STORAGE_PREFIX = 'samaplace:proprietaire:invite-code:v1:';
const SPECIAL_RENT_PREFIX = 'samaplace:proprietaire:special-rent:v1:';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SP-${block(4)}-${block(4)}`;
}

export function normalizeSenegalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 9 && /^7[05678]/.test(digits)) {
    return `+221 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  }
  if (digits.length === 12 && digits.startsWith('221') && /^2217[05678]/.test(digits)) {
    const local = digits.slice(3);
    return `+221 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`;
  }
  return raw.trim();
}

export function isValidSenegalPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return (
    (digits.length === 9 && /^7[05678]\d{7}$/.test(digits)) ||
    (digits.length === 12 && /^2217[05678]\d{7}$/.test(digits))
  );
}

export function phoneDigitsKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('221')) return digits.slice(3);
  return digits;
}

export function loadSpaceInvite(tenantId: TenantId): SpaceInviteState {
  const key = `${INVITE_STORAGE_PREFIX}${tenantId}`;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as SpaceInviteState;
        if (parsed && typeof parsed.code === 'string') return parsed;
      }
    } catch {
      // fallback below
    }
  }
  const initial: SpaceInviteState = {
    code: generateInviteCode(),
    active: true,
    createdAt: new Date().toISOString(),
    renewedAt: null,
    usages: [
      {
        id: 'use_seed_1',
        occupantName: 'Aminata Fall',
        phone: '+221 77 123 45 67',
        usedAt: new Date(Date.now() - 86400_000 * 6).toISOString(),
        status: 'ATTACHED',
      },
      {
        id: 'use_seed_2',
        occupantName: 'Mamadou Diop',
        phone: '+221 78 456 12 34',
        usedAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
        status: 'ATTACHED',
      },
    ],
  };
  saveSpaceInvite(tenantId, initial);
  return initial;
}

export function saveSpaceInvite(tenantId: TenantId, state: SpaceInviteState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${INVITE_STORAGE_PREFIX}${tenantId}`, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function renewSpaceInvite(tenantId: TenantId, current: SpaceInviteState): SpaceInviteState {
  const next: SpaceInviteState = {
    ...current,
    code: generateInviteCode(),
    active: true,
    renewedAt: new Date().toISOString(),
  };
  saveSpaceInvite(tenantId, next);
  return next;
}

export function toggleSpaceInviteActive(tenantId: TenantId, current: SpaceInviteState): SpaceInviteState {
  const next: SpaceInviteState = {
    ...current,
    active: !current.active,
  };
  saveSpaceInvite(tenantId, next);
  return next;
}

export function recordInviteUsage(
  tenantId: TenantId,
  current: SpaceInviteState,
  occupantName: string,
  phone: string
): SpaceInviteState {
  const next: SpaceInviteState = {
    ...current,
    usages: [
      {
        id: `use_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        occupantName,
        phone: normalizeSenegalPhone(phone),
        usedAt: new Date().toISOString(),
        status: 'ATTACHED',
      },
      ...current.usages,
    ],
  };
  saveSpaceInvite(tenantId, next);
  return next;
}

export function loadSpecialRentNotes(tenantId: TenantId): Record<string, SpecialRentNote> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${SPECIAL_RENT_PREFIX}${tenantId}`);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, SpecialRentNote>;
  } catch {
    return {};
  }
}

export function saveSpecialRentNote(tenantId: TenantId, note: SpecialRentNote): void {
  if (typeof window === 'undefined') return;
  const map = loadSpecialRentNotes(tenantId);
  map[note.leaseId] = note;
  try {
    window.localStorage.setItem(`${SPECIAL_RENT_PREFIX}${tenantId}`, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function findDuplicateOccupant(
  occupants: Occupant[],
  phone: string,
  nationalId: string
): Occupant | null {
  const targetPhone = phoneDigitsKey(phone);
  const targetId = nationalId.trim().toLowerCase();
  return (
    occupants.find((occ) => {
      if (targetPhone && phoneDigitsKey(occ.phone) === targetPhone) return true;
      if (targetId && occ.nationalId.trim().toLowerCase() === targetId) return true;
      return false;
    }) ?? null
  );
}

export async function createAttachedOccupant(
  ctx: ExecutionContext,
  existingOccupants: Occupant[],
  input: {
    fullName: string;
    phone: string;
    nationalId: string;
    activity: string;
    preferredLocale: SupportedLocale;
  }
): Promise<Occupant> {
  const tenantId = assertWritableContext(ctx, 'rattachement occupant');
  await simulateNetworkLatency();

  const fullName = input.fullName.trim();
  const phone = normalizeSenegalPhone(input.phone);
  const nationalId = input.nationalId.trim();
  const activity = input.activity.trim();

  if (!fullName || !isValidSenegalPhone(phone) || !nationalId || !activity) {
    throw new Error('OCCUPANT_VALIDATION_ERROR');
  }

  const duplicate = findDuplicateOccupant(existingOccupants, phone, nationalId);
  if (duplicate) {
    throw new Error(`DUPLICATE_OCCUPANT:${duplicate.fullName}`);
  }

  const occupant: Occupant = {
    id: `occ_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenant_id: tenantId,
    fullName,
    phone,
    nationalId,
    activity,
    preferredLocale: input.preferredLocale,
  };

  await db.occupants.add(occupant);

  await auditService.append({
    tenant_id: tenantId,
    actorUserId: ctx.actorUserId,
    actorRole: 'INSTITUTION_ADMIN',
    supportGrantId: ctx.supportGrantId,
    action: 'OCCUPANT_ATTACHED',
    entityType: 'Occupant',
    entityId: occupant.id,
    beforeSummary: 'none',
    afterSummary: `${occupant.fullName} (${occupant.phone})`,
  });

  return occupant;
}

/**
 * #3 — Attribue un local Disponible à un occupant déjà rattaché.
 * Empêche toute double attribution et exige un motif écrit en cas de loyer spécial.
 */
export async function assignAttachedOccupantToSpace(
  ctx: ExecutionContext,
  setupPort: SetupPort,
  activeLeases: Lease[],
  input: {
    occupant: Occupant;
    space: Space;
    startDate: string;
    monthlyRentFcfa: number;
    specialRentReason?: string;
  }
): Promise<{ lease: Lease; space: Space }> {
  const tenantId = assertWritableContext(ctx, 'attribution local');
  await simulateNetworkLatency();

  if (input.space.occupancyStatus !== 'AVAILABLE') {
    throw new Error('SPACE_ALREADY_OCCUPIED');
  }
  const hasActiveLease = activeLeases.some(
    (lease) => lease.spaceId === input.space.id && lease.status === 'ACTIVE'
  );
  if (hasActiveLease) {
    throw new Error('SPACE_ALREADY_OCCUPIED');
  }

  const rent = Math.round(input.monthlyRentFcfa);
  const isSpecialRent = rent !== input.space.monthlyRentFcfa;
  const reason = (input.specialRentReason ?? '').trim();

  if (!input.startDate.trim() || rent <= 0) {
    throw new Error('ASSIGN_VALIDATION_ERROR');
  }
  if (isSpecialRent && !reason) {
    throw new Error('SPECIAL_RENT_REASON_REQUIRED');
  }

  const lease: Lease = {
    id: `lease_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenant_id: tenantId,
    occupantId: input.occupant.id,
    spaceId: input.space.id,
    monthlyRentFcfa: rent,
    startDate: input.startDate.trim(),
    endDate: null,
    status: 'ACTIVE',
    version: 1,
  };

  await db.leases.add(lease);

  const updatedSpace = await setupPort.updateSpace(ctx, input.space.id, {
    zoneId: input.space.zoneId,
    code: input.space.code,
    category: input.space.category,
    monthlyRentFcfa: input.space.monthlyRentFcfa,
    occupancyStatus: 'OCCUPIED',
  });

  if (isSpecialRent) {
    saveSpecialRentNote(tenantId, {
      leaseId: lease.id,
      spaceId: input.space.id,
      referenceRentFcfa: input.space.monthlyRentFcfa,
      specialRentFcfa: rent,
      reason,
      createdAt: new Date().toISOString(),
    });
  }

  await auditService.append({
    tenant_id: tenantId,
    actorUserId: ctx.actorUserId,
    actorRole: 'INSTITUTION_ADMIN',
    supportGrantId: ctx.supportGrantId,
    action: 'SPACE_ASSIGNED_TO_OCCUPANT',
    entityType: 'Lease',
    entityId: lease.id,
    beforeSummary: `space=${input.space.code} (AVAILABLE)`,
    afterSummary: `occupant=${input.occupant.fullName}, rent=${rent}${isSpecialRent ? ` (motif: ${reason})` : ''}`,
  });

  return { lease, space: updatedSpace };
}

/**
 * #4 — Libère un local occupé : termine le bail actif (sans toucher aux échéances passées
 * de l'ancien occupant) et repasse le local en `AVAILABLE`.
 */
export async function releaseOccupiedSpace(
  ctx: ExecutionContext,
  setupPort: SetupPort,
  input: {
    space: Space;
    activeLease: Lease;
    releaseDate?: string;
    reason?: string;
  }
): Promise<{ terminatedLease: Lease; space: Space }> {
  const tenantId = assertWritableContext(ctx, 'libération local');
  await simulateNetworkLatency();

  const endDate = (input.releaseDate ?? new Date().toISOString().slice(0, 10)).trim();
  const terminatedLease: Lease = {
    ...input.activeLease,
    status: 'TERMINATED',
    endDate,
    version: input.activeLease.version + 1,
  };

  await db.leases.put(terminatedLease);

  const updatedSpace = await setupPort.updateSpace(ctx, input.space.id, {
    zoneId: input.space.zoneId,
    code: input.space.code,
    category: input.space.category,
    monthlyRentFcfa: input.space.monthlyRentFcfa,
    occupancyStatus: 'AVAILABLE',
  });

  await auditService.append({
    tenant_id: tenantId,
    actorUserId: ctx.actorUserId,
    actorRole: 'INSTITUTION_ADMIN',
    supportGrantId: ctx.supportGrantId,
    action: 'SPACE_RELEASED',
    entityType: 'Lease',
    entityId: terminatedLease.id,
    beforeSummary: `space=${input.space.code} (OCCUPIED, lease=${input.activeLease.id})`,
    afterSummary: `space=${input.space.code} (AVAILABLE, endDate=${endDate}${input.reason ? `, motif=${input.reason.trim()}` : ''})`,
  });

  return { terminatedLease, space: updatedSpace };
}
