const PREFIX = 'samaplace:occupant-portal';

function readStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Stockage indisponible (navigation privée) : l'espace reste ajouté pour la session.
  }
}

export function readJoinedLeaseIds(userId: string): string[] {
  return readStringArray(`${PREFIX}:joined:${userId}`);
}

export function addJoinedLeaseId(userId: string, leaseId: string): string[] {
  const existing = readJoinedLeaseIds(userId);
  const next = existing.includes(leaseId) ? existing : [...existing, leaseId];
  writeStringArray(`${PREFIX}:joined:${userId}`, next);
  return next;
}

export function readSelectedLeaseId(userId: string): string | null {
  try {
    return localStorage.getItem(`${PREFIX}:selected:${userId}`);
  } catch {
    return null;
  }
}

export function writeSelectedLeaseId(userId: string, leaseId: string | null): void {
  try {
    const key = `${PREFIX}:selected:${userId}`;
    if (leaseId) localStorage.setItem(key, leaseId);
    else localStorage.removeItem(key);
  } catch {
    // Stockage indisponible : la sélection reste en mémoire.
  }
}
