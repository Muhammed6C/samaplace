import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDownToLine, ArrowRight, Banknote, CircleAlert, ClipboardList, Wallet } from 'lucide-react';
import type { ExecutionContext } from '@core/contracts/ports';
import { Card, Message, Skeleton } from '@shared/design-system';
import { useAnalyticsDashboard } from '@modules/analytics-reconciliation/application/useAnalyticsDashboard';
import type { TenantDashboardKpis } from '@modules/analytics-reconciliation/domain/kpi-aggregator';
import { FcfaBadge } from '@shared/ui-primitives/FcfaBadge';

function MetricCard({ title, amount, detail, icon, tone = 'text-primaire' }: {
  title: string;
  amount: number;
  detail: string;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <Card as="section" className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-encre-douce">{title}</p>
          <FcfaBadge amount={amount} className="mt-3 text-xl font-bold text-encre sm:text-2xl" />
        </div>
        <span className={`rounded-2xl bg-accent-doux p-3 ${tone}`} aria-hidden="true">{icon}</span>
      </div>
      <p className="mt-3 text-xs text-encre-douce">{detail}</p>
      <span className="absolute inset-x-0 bottom-0 h-1 bg-primaire/15" aria-hidden="true" />
    </Card>
  );
}

export function AnalyticsDashboardPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const { getKpis } = useAnalyticsDashboard(ctx);
  const [kpis, setKpis] = useState<TenantDashboardKpis | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void getKpis().then((data) => { if (active) setKpis(data); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [ctx.tenantId]);

  if (error) return <Message ton="erreur" titre="Tableau de bord indisponible">Les indicateurs n’ont pas pu être chargés. Réessayez dans un instant.</Message>;
  if (!kpis) return <div className="space-y-5" aria-busy="true"><Skeleton forme="carte" className="h-36" /><div className="grid gap-4 sm:grid-cols-3"><Skeleton forme="carte" className="h-36" /><Skeleton forme="carte" className="h-36" /><Skeleton forme="carte" className="h-36" /></div></div>;

  const rate = Math.min(100, Math.max(0, kpis.collectionRatePercent));
  const outstandingPercent = 100 - rate;

  return (
    <main className="space-y-6 pb-8" aria-busy="false">
      <header className="relative overflow-hidden rounded-3xl bg-primaire p-5 text-sur-primaire sm:p-7">
        <div className="absolute -right-10 -top-16 size-56 rounded-full border-[32px] border-white/10" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sur-primaire/75">Espace de gestion · Synthèse financière</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Tableau de bord</h1>
            <p className="mt-2 max-w-xl text-sm text-sur-primaire/80">Suivez les loyers attendus, les encaissements et les montants à recouvrer.</p>
          </div>
          {ctx.readOnly && <span className="w-fit rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">Consultation en lecture seule</span>}
        </div>
      </header>

      <section aria-label="Indicateurs financiers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="Loyers attendus" amount={kpis.totalDueFcfa} detail="Montant total des échéances" icon={<Banknote size={21} />} />
        <MetricCard title="Total encaissé" amount={kpis.totalCollectedFcfa} detail={`${rate} % des loyers attendus`} icon={<Wallet size={21} />} tone="text-succes-texte" />
        <MetricCard title="Reste à recouvrer" amount={kpis.totalArrearsFcfa} detail="Solde restant sur les échéances" icon={<CircleAlert size={21} />} tone="text-alerte" />
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <Card as="section" className="p-5 sm:p-6" aria-labelledby="collection-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-sm text-encre-douce">Performance de recouvrement</p><h2 id="collection-title" className="mt-1 text-xl font-bold text-encre">Progression des encaissements</h2></div>
            <span className="rounded-full bg-succes-doux px-3 py-1 text-sm font-bold text-succes-texte">{rate} %</span>
          </div>
          <div className="mt-6" role="img" aria-label={`${rate} % encaissé, ${outstandingPercent} % restant à recouvrer`}>
            <div className="flex h-4 overflow-hidden rounded-full bg-alerte-doux">
              <div className="rounded-full bg-primaire transition-[width] duration-500" style={{ width: `${rate}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-encre-douce"><span>Encaissé · {rate} %</span><span>À recouvrer · {outstandingPercent} %</span></div>
          </div>
          <div className="mt-6 grid gap-4 border-t border-bordure pt-4 sm:grid-cols-2">
            <div><p className="text-xs text-encre-douce">Reçu à ce jour</p><FcfaBadge amount={kpis.totalCollectedFcfa} className="mt-1 font-semibold text-encre" /></div>
            <div><p className="text-xs text-encre-douce">Montant restant</p><FcfaBadge amount={kpis.totalArrearsFcfa} className="mt-1 font-semibold text-alerte" /></div>
          </div>
        </Card>

        <Card as="section" className="flex flex-col p-5 sm:p-6" aria-labelledby="actions-title">
          <p className="text-sm text-encre-douce">Accès rapide</p><h2 id="actions-title" className="mt-1 text-xl font-bold text-encre">Suivre votre activité</h2>
          <div className="mt-4 grid gap-2">
            <Link to={`/app/${tenant}/occupants`} className="flex min-h-14 items-center gap-3 rounded-xl border border-bordure p-3 text-sm font-semibold text-encre no-underline transition-colors hover:bg-fond"><span className="rounded-lg bg-accent-doux p-2 text-primaire"><ClipboardList size={18} aria-hidden="true" /></span><span className="flex-1">Échéances et locataires</span><ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to={`/app/${tenant}/arrears`} className="flex min-h-14 items-center gap-3 rounded-xl border border-bordure p-3 text-sm font-semibold text-encre no-underline transition-colors hover:bg-fond"><span className="rounded-lg bg-alerte-doux p-2 text-alerte"><ArrowDownToLine size={18} aria-hidden="true" /></span><span className="flex-1">Consulter les impayés</span><ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <p className="mt-auto pt-5 text-xs text-encre-douce">Les montants sont calculés à partir des échéances de cet espace.</p>
        </Card>
      </div>
    </main>
  );
}
