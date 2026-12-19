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
const ACTIVE_SPACE_PREFIX = 'samaplace_active_space_v1_';

function getStorageKey(actorUserId: string): string {
  return `${STORAGE_PREFIX}${actorUserId || 'anonymous'}`;
}

function getActiveStorageKey(actorUserId: string): string {
  return `${ACTIVE_SPACE_PREFIX}${actorUserId || 'anonymous'}`;
}

export function listJoinedSpaces(actorUserId: string): JoinedSpace[] {
  try {
    const raw = window.localStorage.getItem(getStorageKey(actorUserId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const unique: JoinedSpace[] = [];
    for (const item of parsed as JoinedSpace[]) {
      if (item && typeof item.tenantId === 'string' && !seen.has(item.tenantId)) {
        seen.add(item.tenantId);
        unique.push(item);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function getActiveJoinedSpaceId(actorUserId: string): string | null {
  const spaces = listJoinedSpaces(actorUserId);
  if (spaces.length === 0) return null;
  try {
    const saved = window.localStorage.getItem(getActiveStorageKey(actorUserId));
    if (saved && spaces.some((s) => s.tenantId === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return spaces[0]?.tenantId ?? null;
}

export function setActiveJoinedSpaceId(actorUserId: string, tenantId: string): void {
  try {
    window.localStorage.setItem(getActiveStorageKey(actorUserId), tenantId);
  } catch {
    // Ignore storage quota errors in prototype mode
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
