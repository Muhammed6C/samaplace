import type { Tenant, TenantId, User } from '@core/contracts/domain-types';
import type { TenantPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';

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

  async updateTenantStatus(tenantId: TenantId, status: Tenant['status']): Promise<Tenant> {
    await simulateNetworkLatency();
    await db.tenants.update(tenantId, { status });
    const updated = await db.tenants.get(tenantId);
    if (!updated) throw new Error('Espace client introuvable.');
    return updated;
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
