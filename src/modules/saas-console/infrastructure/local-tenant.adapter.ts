import type { Tenant, TenantId, User } from '@core/contracts/domain-types';
import type { TenantPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';
import { localPrefs } from '@core/persistence/local-storage';
import { assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { auditService } from '@core/audit';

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
    if (status === 'SUSPENDED' && !reason?.trim()) {
      throw new Error('Un motif est obligatoire pour suspendre un espace client.');
    }
    let previousStatus: Tenant['status'] | undefined;
    const updated = await db.transaction('rw', [db.tenants, db.subscriptions], async () => {
      const tenant = await db.tenants.get(tenantId);
      if (!tenant) throw new Error('Espace client introuvable.');
      previousStatus = tenant.status;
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
    const actor = localPrefs.getSession()?.user.id;
    if (actor && previousStatus !== status) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: status === 'SUSPENDED' ? 'PLATFORM_CLIENT_SUSPENDED' : 'PLATFORM_CLIENT_REACTIVATED', entityType: 'Tenant', entityId: tenantId, beforeSummary: JSON.stringify({ status: previousStatus }), afterSummary: JSON.stringify({ status, reason: reason?.trim() || null }) });
    return updated;
  }

  async updateTenantModules(tenantId: TenantId, modules: Tenant['enabledModules']): Promise<Tenant> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'clients:manage');
    const existing = await db.tenants.get(tenantId);
    if (!existing) throw new Error('Tenant introuvable.');
    const uniqueModules = [...new Set(modules)];
    await db.tenants.update(tenantId, { enabledModules: uniqueModules });
    const updated = await db.tenants.get(tenantId);
    if (!updated) throw new Error('Tenant introuvable.');
    const actor = localPrefs.getSession()?.user.id;
    if (actor) {
      await auditService.append({
        tenant_id: 'PLATFORM',
        actorUserId: actor,
        actorRole: 'SAMAPLACE_ADMIN',
        supportGrantId: null,
        action: 'PLATFORM_CLIENT_MODULES_UPDATED',
        entityType: 'Tenant',
        entityId: tenantId,
        beforeSummary: JSON.stringify({ enabledModules: existing.enabledModules }),
        afterSummary: JSON.stringify({ enabledModules: uniqueModules }),
      });
    }
    return updated;
  }

  async listUsers(tenantId: TenantId | null): Promise<User[]> {
    if (!tenantId) return db.users.toArray();
    return db.users.where('tenantId').equals(tenantId).toArray();
  }
}

export const localTenantAdapter = new LocalTenantAdapter();
