import type { ExecutionContext } from '@core/contracts/ports';
import { localAnalyticsAdapter } from '@modules/analytics-reconciliation/infrastructure/local-analytics.adapter';

export function useAnalyticsDashboard(ctx: ExecutionContext) {
  return {
    getKpis: () => localAnalyticsAdapter.getDashboardKpis(ctx),
  };
}
