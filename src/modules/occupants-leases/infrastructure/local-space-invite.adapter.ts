export interface JoinedSpace {
  tenantId: string;
  spaceLabel: string;
  ownerName: string;
  city: string;
  inviteCode: string;
  joinedAt: string;
}

export type JoinSpaceResult =
  | { ok: true; space: JoinedSpace }
  | { ok: false; reason: 'INVALID_CODE' | 'ALREADY_JOINED' };

interface InviteCatalogEntry {
  tenantId: string;
  spaceLabel: string;
  ownerName: string;
  city: string;
  status: 'VALID' | 'EXPIRED' | 'USED';
}

const INVITE_CATALOG: Record<string, InviteCatalogEntry> = {
  'SAMA-4F7K': {
    tenantId: 'ten_sandaga',
    spaceLabel: 'Marché Sandaga · Boutique A12',
    ownerName: 'Fatou Sarr',
    city: 'Dakar',
    status: 'VALID',
  },
  'SAMA-9TQ2': {
    tenantId: 'ten_ucad',
    spaceLabel: 'Campus UCAD · Pavillon B4',
    ownerName: 'Awa Ndiaye',
    city: 'Dakar',
    status: 'VALID',
  },
  'SAMA-EXP1': {
    tenantId: 'ten_sandaga',
    spaceLabel: 'Marché Sandaga',
    ownerName: 'Fatou Sarr',
    city: 'Dakar',
    status: 'EXPIRED',
  },
  'SAMA-USE1': {
    tenantId: 'ten_ucad',
    spaceLabel: 'Campus UCAD',
    ownerName: 'Awa Ndiaye',
    city: 'Dakar',
    status: 'USED',
  },
};

const STORAGE_PREFIX = 'samaplace_joined_spaces_v1_';

function getStorageKey(actorUserId: string): string {
  return `${STORAGE_PREFIX}${actorUserId || 'anonymous'}`;
}

export function listJoinedSpaces(actorUserId: string): JoinedSpace[] {
  try {
    const raw = window.localStorage.getItem(getStorageKey(actorUserId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as JoinedSpace[]) : [];
  } catch {
    return [];
  }
}

function saveJoinedSpaces(actorUserId: string, spaces: JoinedSpace[]): void {
  try {
    window.localStorage.setItem(getStorageKey(actorUserId), JSON.stringify(spaces));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export async function joinSpaceWithCode(
  actorUserId: string,
  rawCode: string,
): Promise<JoinSpaceResult> {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized || !/^[A-Z0-9-]{4,16}$/.test(normalized)) {
    return { ok: false, reason: 'INVALID_CODE' };
  }

  const entry = INVITE_CATALOG[normalized];
  if (!entry || entry.status !== 'VALID') {
    return { ok: false, reason: 'INVALID_CODE' };
  }

  const existing = listJoinedSpaces(actorUserId);
  if (existing.some((s) => s.tenantId === entry.tenantId)) {
    return { ok: false, reason: 'ALREADY_JOINED' };
  }

  const joined: JoinedSpace = {
    tenantId: entry.tenantId,
    spaceLabel: entry.spaceLabel,
    ownerName: entry.ownerName,
    city: entry.city,
    inviteCode: normalized,
    joinedAt: new Date().toISOString(),
  };

  saveJoinedSpaces(actorUserId, [...existing, joined]);
  return { ok: true, space: joined };
}
