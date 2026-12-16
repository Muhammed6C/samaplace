import type { ExecutionContext } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { requireTenantId } from '@core/persistence/tenant-guard';
import { computeDashboardKpis, type TenantDashboardKpis } from '@modules/analytics-reconciliation/domain/kpi-aggregator';

export class LocalAnalyticsAdapter {
  async getDashboardKpis(ctx: ExecutionContext): Promise<TenantDashboardKpis> {
    const tenantId = requireTenantId(ctx);
    const installments = await db.installments.where('tenant_id').equals(tenantId).toArray();
    return computeDashboardKpis(installments);
  }
}

export const localAnalyticsAdapter = new LocalAnalyticsAdapter();
