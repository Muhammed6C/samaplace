export type ClaimMobileMoneyProvider = 'WAVE' | 'ORANGE_MONEY' | 'FREE_MONEY';
export type PaymentClaimStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface PaymentClaim {
  id: string;
  tenantId: string;
  actorUserId: string;
  installmentId: string;
  provider: ClaimMobileMoneyProvider;
  transactionRef: string;
  note?: string;
  status: PaymentClaimStatus;
  createdAt: string;
}

export type CreatePaymentClaimResult =
  | { ok: true; claim: PaymentClaim }
  | { ok: false; reason: 'INVALID_REF' };

const STORAGE_PREFIX = 'samaplace_payment_claims_v1_';

function getStorageKey(actorUserId: string): string {
  return `${STORAGE_PREFIX}${actorUserId || 'anonymous'}`;
}

function readAllUserClaims(actorUserId: string): PaymentClaim[] {
  try {
    const raw = window.localStorage.getItem(getStorageKey(actorUserId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PaymentClaim[]) : [];
  } catch {
    return [];
  }
}

function writeAllUserClaims(actorUserId: string, claims: PaymentClaim[]): void {
  try {
    window.localStorage.setItem(getStorageKey(actorUserId), JSON.stringify(claims));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function listClaims(actorUserId: string, tenantId: string | null): PaymentClaim[] {
  if (!tenantId) return [];
  return readAllUserClaims(actorUserId).filter((c) => c.tenantId === tenantId);
}

export function getClaimedInstallmentIds(
  actorUserId: string,
  tenantId: string | null,
): Set<string> {
  const claims = listClaims(actorUserId, tenantId);
  return new Set(claims.filter((c) => c.status === 'PENDING').map((c) => c.installmentId));
}

export async function createClaim(input: {
  actorUserId: string;
  tenantId: string;
  installmentId: string;
  provider: ClaimMobileMoneyProvider;
  transactionRef: string;
  note?: string;
}): Promise<CreatePaymentClaimResult> {
  const cleanedRef = input.transactionRef.trim();
  if (cleanedRef.length < 4) {
    return { ok: false, reason: 'INVALID_REF' };
  }

  const cleanedNote = input.note?.trim();
  const claim: PaymentClaim = {
    id: `clm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    tenantId: input.tenantId,
    actorUserId: input.actorUserId,
    installmentId: input.installmentId,
    provider: input.provider,
    transactionRef: cleanedRef,
    note: cleanedNote ? cleanedNote : undefined,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };

  const existing = readAllUserClaims(input.actorUserId);
  writeAllUserClaims(input.actorUserId, [claim, ...existing]);

  return { ok: true, claim };
}
