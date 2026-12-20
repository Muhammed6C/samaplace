export interface JoinCodeTarget {
  code: string;
  tenantId: string;
  occupantId: string;
  leaseId: string;
  expiresAt?: string;
}

/**
 * Codes d'invitation de démonstration (L1).
 * En L2, le propriétaire les génère depuis son espace et les envoie par SMS.
 */
export const DEMO_JOIN_CODES: JoinCodeTarget[] = [
  { code: 'SAMA-4F7K', tenantId: 'ten_sandaga', occupantId: 'occ_san_1', leaseId: 'lease_san_1' },
  { code: 'SAMA-7Q2M', tenantId: 'ten_sandaga', occupantId: 'occ_san_1', leaseId: 'lease_san_3' },
];

/** Met en forme la saisie : majuscules et tiret après SAMA. */
export function formatJoinCodeInput(value: string): string {
  const raw = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw;
}

export function normalizeJoinCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function findJoinCode(value: string): JoinCodeTarget | null {
  const normalized = normalizeJoinCode(value);
  if (normalized.length !== 8) return null;
  return DEMO_JOIN_CODES.find((target) => normalizeJoinCode(target.code) === normalized) ?? null;
}

export function isJoinCodeExpired(target: JoinCodeTarget, now = new Date()): boolean {
  if (!target.expiresAt) return false;
  const expires = Date.parse(target.expiresAt);
  return Number.isFinite(expires) && expires < now.getTime();
}
