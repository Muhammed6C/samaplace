import type { EntityId, TenantId } from '@core/contracts/domain-types';

/**
 * Moteur d'idempotence client : évite les doubles soumissions (double clic, retry 3G).
 */
export function buildPaymentIdempotencyKey(
  tenantId: TenantId,
  installmentId: EntityId,
  attemptNonce: string
): string {
  return `idem_${tenantId}_${installmentId}_${attemptNonce}`;
}

export function generateAttemptNonce(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 12);
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export class InFlightLockRegistry {
  private activeKeys = new Set<string>();

  acquire(key: string): boolean {
    if (this.activeKeys.has(key)) {
      return false;
    }
    this.activeKeys.add(key);
    return true;
  }

  release(key: string): void {
    this.activeKeys.delete(key);
  }
}

export const paymentInFlightLock = new InFlightLockRegistry();
