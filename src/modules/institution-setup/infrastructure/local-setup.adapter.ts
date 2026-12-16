import type { BillingRule, Site, Space, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { simulateNetworkLatency } from '@core/sandbox';

export class LocalSetupAdapter implements SetupPort {
  async listSites(ctx: ExecutionContext): Promise<Site[]> {
    const tenantId = requireTenantId(ctx);
    return db.sites.where('tenant_id').equals(tenantId).toArray();
  }

  async listZones(ctx: ExecutionContext): Promise<Zone[]> {
    const tenantId = requireTenantId(ctx);
    return db.zones.where('tenant_id').equals(tenantId).toArray();
  }

  async listSpaces(ctx: ExecutionContext): Promise<Space[]> {
    const tenantId = requireTenantId(ctx);
    return db.spaces.where('tenant_id').equals(tenantId).toArray();
  }

  async createSpace(ctx: ExecutionContext, input: Omit<Space, 'id' | 'tenant_id'>): Promise<Space> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création emplacement');
    const space: Space = { ...input, id: `spc_${Date.now()}`, tenant_id: tenantId };
    await db.spaces.add(space);
    return space;
  }

  async importSpacesBatch(
    ctx: ExecutionContext,
    rows: Array<Omit<Space, 'id' | 'tenant_id'>>
  ): Promise<{ importedCount: number }> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'import lot emplacements');
    const records: Space[] = rows.map((r, idx) => ({
      ...r,
      id: `spc_imp_${Date.now()}_${idx}`,
      tenant_id: tenantId,
    }));
    await db.spaces.bulkAdd(records);
    return { importedCount: records.length };
  }

  async getBillingRule(ctx: ExecutionContext): Promise<BillingRule | null> {
    const tenantId = requireTenantId(ctx);
    const rule = await db.billingRules.where('tenant_id').equals(tenantId).first();
    return rule ?? null;
  }

  async saveBillingRule(
    ctx: ExecutionContext,
    rule: Omit<BillingRule, 'id' | 'tenant_id'>
  ): Promise<BillingRule> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'sauvegarde règle échéance');
    const record: BillingRule = { ...rule, id: `rule_${tenantId}`, tenant_id: tenantId };
    await db.billingRules.put(record);
    return record;
  }
}

export const localSetupAdapter = new LocalSetupAdapter();
