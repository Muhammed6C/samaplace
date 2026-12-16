import { useEffect, useState } from 'react';
import type { ExecutionContext } from '@core/contracts/ports';
import { useAnalyticsDashboard } from '@modules/analytics-reconciliation/application/useAnalyticsDashboard';
import type { TenantDashboardKpis } from '@modules/analytics-reconciliation/domain/kpi-aggregator';
import { FcfaBadge } from '@shared/ui-primitives/FcfaBadge';

export function AnalyticsDashboardPage({ ctx }: { ctx: ExecutionContext }) {
  const { getKpis } = useAnalyticsDashboard(ctx);
  const [kpis, setKpis] = useState<TenantDashboardKpis | null>(null);

  useEffect(() => {
    void getKpis().then(setKpis);
  }, [ctx.tenantId]);

  if (!kpis) return <p className="text-sm text-encre-douce">Calcul des indicateurs...</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Tableau de bord &amp; Rapprochement</h1>
        {ctx.readOnly && (
          <span className="rounded bg-ardoise-200 px-2.5 py-1 text-xs font-semibold text-encre-douce">
            Consultation Lecture Seule
          </span>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-carte p-4">
          <p className="text-xs text-encre-douce">Attendu total</p>
          <FcfaBadge amount={kpis.totalDueFcfa} className="text-lg" />
        </div>
        <div className="rounded-lg border bg-carte p-4">
          <p className="text-xs text-encre-douce">Encaissé</p>
          <FcfaBadge amount={kpis.totalCollectedFcfa} className="text-lg text-primaire" />
        </div>
        <div className="rounded-lg border bg-carte p-4">
          <p className="text-xs text-encre-douce">Reste à recouvrer ({kpis.collectionRatePercent}%)</p>
          <FcfaBadge amount={kpis.totalArrearsFcfa} className="text-lg text-alerte" />
        </div>
      </div>
    </div>
  );
}
