import type { EntityId, TenantId } from '@core/contracts/domain-types';

export type DomainEvent =
  | { type: 'PAYMENT_CONFIRMED'; tenantId: TenantId; installmentId: EntityId; receiptNumber: string }
  | { type: 'PAYMENT_FAILED'; tenantId: TenantId; paymentIntentId: EntityId }
  | { type: 'OFFLINE_SYNC_COMPLETED'; tenantId: TenantId; syncedCount: number; conflictCount: number }
  | { type: 'ADJUSTMENT_RECORDED'; tenantId: TenantId; installmentId: EntityId }
  | { type: 'SUPPORT_SESSION_CHANGED'; activeTenantId: TenantId | null; readOnly: boolean };

type EventListener<T extends DomainEvent['type']> = (
  event: Extract<DomainEvent, { type: T }>
) => void;

class TypedEventBus {
  private listeners = new Map<DomainEvent['type'], Set<(event: DomainEvent) => void>>();

  subscribe<T extends DomainEvent['type']>(type: T, listener: EventListener<T>): () => void {
    const existing = this.listeners.get(type) ?? new Set();
    const wrapped = listener as (event: DomainEvent) => void;
    existing.add(wrapped);
    this.listeners.set(type, existing);
    return () => {
      existing.delete(wrapped);
    };
  }

  publish(event: DomainEvent): void {
    const set = this.listeners.get(event.type);
    if (!set) return;
    set.forEach((fn) => fn(event));
  }
}

export const domainEventBus = new TypedEventBus();
