import type { Tenant, TenantId, User } from '@core/contracts/domain-types';
import type { TenantPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';
import { localPrefs } from '@core/persistence/local-storage';
import { assertPlatformPermission } from '@core/domain-engines/platform-rbac';

export class LocalTenantAdapter implements TenantPort {
  async listTenants(): Promise<Tenant[]> {
    await simulateNetworkLatency();
    return db.tenants.toArray();
  }

  async getTenantById(tenantId: TenantId): Promise<Tenant | null> {
    const found = await db.tenants.get(tenantId);
    return found ?? null;
  }

  async getTenantBySlug(slug: string): Promise<Tenant | null> {
    const found = await db.tenants.where('slug').equals(slug).first();
    return found ?? null;
  }

  async createTenant(input: Omit<Tenant, 'id' | 'createdAt'>): Promise<Tenant> {
    await simulateNetworkLatency();
    const tenant: Tenant = {
      ...input,
      id: `ten_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    await db.tenants.add(tenant);
    return tenant;
  }

  async updateTenantStatus(tenantId: TenantId, status: Tenant['status'], reason?: string): Promise<Tenant> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'clients:manage');
    return db.transaction('rw', [db.tenants, db.subscriptions], async () => {
      const tenant = await db.tenants.get(tenantId);
      if (!tenant) throw new Error('Espace client introuvable.');
      if (tenant.status === status) return tenant;
      const subscriptions = await db.subscriptions.where('tenant_id').equals(tenantId).toArray();
      for (const subscription of subscriptions) {
        const now = new Date().toISOString();
        const nextSubscription = status === 'SUSPENDED'
          ? {
              ...subscription,
              status: 'SUSPENDED' as const,
              previousStatus: subscription.status === 'SUSPENDED' ? subscription.previousStatus ?? 'ACTIVE' : subscription.status,
              history: [...(subscription.history ?? []), {
                id: `sub_event_${Date.now()}`,
                type: 'SUSPENDED' as const,
                createdAt: now,
                reason: reason?.trim() || undefined,
              }],
            }
          : {
              ...subscription,
              status: subscription.previousStatus ?? 'ACTIVE' as const,
              previousStatus: null,
              history: [...(subscription.history ?? []), {
                id: `sub_event_${Date.now()}`,
                type: 'REACTIVATED' as const,
                createdAt: now,
                reason: reason?.trim() || undefined,
              }],
            };
        await db.subscriptions.put(nextSubscription);
      }
      const updated: Tenant = { ...tenant, status };
      await db.tenants.put(updated);
      return updated;
    });
  }

  async updateTenantModules(tenantId: TenantId, modules: Tenant['enabledModules']): Promise<Tenant> {
    await simulateNetworkLatency();
    await db.tenants.update(tenantId, { enabledModules: modules });
    const updated = await db.tenants.get(tenantId);
    if (!updated) throw new Error('Tenant introuvable.');
    return updated;
  }

  async listUsers(tenantId: TenantId | null): Promise<User[]> {
    if (!tenantId) return db.users.toArray();
    return db.users.where('tenantId').equals(tenantId).toArray();
  }
}

export const localTenantAdapter = new LocalTenantAdapter();
