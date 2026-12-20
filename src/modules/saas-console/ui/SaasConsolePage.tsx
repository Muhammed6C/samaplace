import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, Building2, CalendarDays,
  CheckCircle2, Clock3, CreditCard, Info, Plus, RefreshCw, Users,
} from 'lucide-react';
import type {
  PlatformActivitySeriesPoint,
  PlatformAnalyticsPeriod,
  PlatformDashboardSummary,
  PlatformMetricValue,
  PlatformPlanPopularity,
  PlatformPromotion,
  PlatformRevenueSeriesPoint,
  SubscriptionPlan,
  Tenant,
  TenantSubscription,
} from '@core/contracts/domain-types';
import { Card, Message, Skeleton } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type PeriodPreset = '7d' | '30d' | 'month' | 'quarter' | 'year' | 'custom';
type SubscriptionState = 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';

type DashboardBundle = {
  summary: PlatformDashboardSummary;
  yoySummary: PlatformDashboardSummary;
  revenueSeries: PlatformRevenueSeriesPoint[];
  activitySeries: PlatformActivitySeriesPoint[];
  planPopularity: PlatformPlanPopularity[];
  tenants: Tenant[];
  subscriptions: TenantSubscription[];
  plans: SubscriptionPlan[];
  promotions: PlatformPromotion[];
};

const TIME_ZONE = 'Africa/Dakar';
const DAY_MS = 86_400_000;
const STATES: SubscriptionState[] = ['ACTIVE', 'TRIAL', 'EXPIRED', 'SUSPENDED'];
const PLAN_COLORS = ['#3478df', '#70a1ef', '#48a785', '#edb454', '#a78bca'];
const STATE_LABELS: Record<SubscriptionState, string> = {
  ACTIVE: 'Actifs', TRIAL: 'En essai', EXPIRED: 'Expirés', SUSPENDED: 'Suspendus',
};
const STATE_COLORS: Record<SubscriptionState, string> = {
  ACTIVE: '#168568', TRIAL: '#e1a43a', EXPIRED: '#e07861', SUSPENDED: '#a8b3c2',
};
const STATE_BADGES: Record<SubscriptionState, string> = {
  ACTIVE: 'bg-succes-doux text-succes-texte', TRIAL: 'bg-attente-doux text-attente',
  EXPIRED: 'bg-alerte-doux text-alerte', SUSPENDED: 'bg-ardoise-100 text-encre-douce',
};

function getState(tenant: Tenant, subscription?: TenantSubscription): SubscriptionState {
  if (tenant.status === 'SUSPENDED' || subscription?.status === 'SUSPENDED') return 'SUSPENDED';
  return subscription?.status ?? 'ACTIVE';
}

function formatMoney(value: number, compact = false) {
  if (compact && Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toLocaleString('fr-SN', { maximumFractionDigits: 1 })} M`;
  if (compact && Math.abs(value) >= 1_000) return `${(value / 1_000).toLocaleString('fr-SN', { maximumFractionDigits: 0 })} k`;
  return new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium', timeZone: TIME_ZONE }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium', timeStyle: 'short', timeZone: TIME_ZONE }).format(new Date(value));
}

function toInputDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildPeriod(preset: PeriodPreset, customFrom: string, customTo: string, now: Date): {
  period: PlatformAnalyticsPeriod;
  yoyPeriod: PlatformAnalyticsPeriod;
  isPartial: boolean;
} {
  const todayStartMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  let fromMs: number;
  let toMs: number;

  if (preset === '7d') {
    toMs = todayStartMs + DAY_MS;
    fromMs = toMs - 7 * DAY_MS;
  } else if (preset === '30d') {
    toMs = todayStartMs + DAY_MS;
    fromMs = toMs - 30 * DAY_MS;
  } else if (preset === 'month') {
    fromMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    toMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  } else if (preset === 'quarter') {
    const qStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
    fromMs = Date.UTC(now.getUTCFullYear(), qStartMonth, 1);
    toMs = Date.UTC(now.getUTCFullYear(), qStartMonth + 3, 1);
  } else if (preset === 'year') {
    fromMs = Date.UTC(now.getUTCFullYear(), 0, 1);
    toMs = Date.UTC(now.getUTCFullYear() + 1, 0, 1);
  } else {
    const parsedFrom = Date.parse(`${customFrom}T00:00:00.000Z`);
    const parsedTo = Date.parse(`${customTo}T00:00:00.000Z`);
    fromMs = Number.isFinite(parsedFrom) ? parsedFrom : todayStartMs - 29 * DAY_MS;
    toMs = Number.isFinite(parsedTo) && parsedTo >= fromMs ? parsedTo + DAY_MS : fromMs + 30 * DAY_MS;
  }

  const fromDate = new Date(fromMs);
  const toDate = new Date(toMs);
  const yoyFrom = new Date(Date.UTC(fromDate.getUTCFullYear() - 1, fromDate.getUTCMonth(), fromDate.getUTCDate())).toISOString();
  const yoyTo = new Date(Date.UTC(toDate.getUTCFullYear() - 1, toDate.getUTCMonth(), toDate.getUTCDate())).toISOString();

  return {
    period: { from: fromDate.toISOString(), to: toDate.toISOString(), timeZone: TIME_ZONE },
    yoyPeriod: { from: yoyFrom, to: yoyTo, timeZone: TIME_ZONE },
    isPartial: toMs > now.getTime(),
  };
}

function formatMetricValue(metric: PlatformMetricValue): string {
  if (metric.value === null) return 'Indisponible';
  if (metric.unit === 'XOF') return `${formatMoney(metric.value)} FCFA`;
  if (metric.unit === 'RATE') return `${metric.value} %`;
  return String(metric.value);
}

function bucketLabel(fromIso: string, toIso: string): string {
  const spanDays = (Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS;
  const date = new Date(fromIso);
  if (spanDays <= 2) {
    return new Intl.DateTimeFormat('fr-SN', { day: '2-digit', month: 'short', timeZone: TIME_ZONE }).format(date).replace('.', '');
  }
  return new Intl.DateTimeFormat('fr-SN', { month: 'short', year: '2-digit', timeZone: TIME_ZONE }).format(date).replace('.', '');
}

function AvailabilityBadge({ availability }: { availability: PlatformMetricValue['availability'] }) {
  if (availability === 'AVAILABLE') return null;
  const label = availability === 'PARTIAL' ? 'Partiel' : 'Source absente';
  const cls = availability === 'PARTIAL' ? 'bg-attente-doux text-attente' : 'bg-ardoise-100 text-encre-douce';
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{label}</span>;
}

function ChangePill({ metric, yoyMetric }: { metric: PlatformMetricValue; yoyMetric?: PlatformMetricValue }) {
  if (metric.value === null) {
    return <span className="text-xs text-encre-douce">Aucune source fiable</span>;
  }
  if (metric.percentChange === null) {
    return (
      <span className="text-xs text-encre-douce">
        Variation indisponible (période préc. : {metric.previousValue === null ? '—' : metric.previousValue})
      </span>
    );
  }
  const positive = metric.percentChange >= 0;
  const deltaText = metric.absoluteChange !== null
    ? `${metric.absoluteChange >= 0 ? '+' : ''}${metric.unit === 'XOF' ? `${formatMoney(metric.absoluteChange, true)} F` : metric.absoluteChange}`
    : '';
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${positive ? 'bg-succes-doux text-succes-texte' : 'bg-alerte-doux text-alerte'}`}>
        {positive ? <ArrowUpRight size={13} aria-hidden="true" /> : <ArrowDownRight size={13} aria-hidden="true" />}
        {Math.abs(metric.percentChange)} % {deltaText ? `(${deltaText})` : ''}
      </span>
      {yoyMetric && yoyMetric.percentChange !== null && (
        <span className="text-[11px] text-encre-douce">
          · N-1 : {yoyMetric.percentChange >= 0 ? '+' : ''}{yoyMetric.percentChange} %
        </span>
      )}
    </span>
  );
}

function StatCard({
  label, metric, yoyMetric, caption, icon, tone = 'text-primaire', to,
}: {
  label: string;
  metric: PlatformMetricValue;
  yoyMetric?: PlatformMetricValue;
  caption: string;
  icon: ReactNode;
  tone?: string;
  to?: string;
}) {
  const card = (
    <Card as="section" className={`relative min-w-0 overflow-hidden p-4 transition ${to ? 'hover:border-primaire/40 hover:shadow-carte' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-xs font-medium text-encre-douce sm:text-sm">{label}</p>
            <AvailabilityBadge availability={metric.availability} />
          </div>
          <p className={`mt-2 truncate text-xl font-bold tracking-tight sm:text-2xl ${metric.value === null ? 'text-encre-douce' : 'text-encre'}`}>
            {formatMetricValue(metric)}
          </p>
        </div>
        <span className={`rounded-xl bg-accent-doux p-2.5 ${tone}`} aria-hidden="true">{icon}</span>
      </div>
      <div className="mt-2 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1">
        <ChangePill metric={metric} yoyMetric={yoyMetric} />
      </div>
      <p className="mt-1 text-xs text-encre-douce">{caption}</p>
      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primaire/10" aria-hidden="true" />
    </Card>
  );

  if (!to) return card;
  return (
    <Link to={to} className="block rounded-2xl text-inherit no-underline focus-visible:outline-2 focus-visible:outline-primaire">
      {card}
    </Link>
  );
}

export function SaasConsolePage() {
  const navigate = useNavigate();
  const {
    getDashboardSummary, getRevenueSeries, getActivitySeries, getPlanPopularity,
    listTenants, listSubscriptions, listPlans, listPromotions,
  } = useSaasTenants();

  const [preset, setPreset] = useState<PeriodPreset>('month');
  const [customFrom, setCustomFrom] = useState(() => toInputDate(new Date(Date.now() - 29 * DAY_MS)));
  const [customTo, setCustomTo] = useState(() => toInputDate(new Date()));
  const [bundle, setBundle] = useState<DashboardBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const periodSpec = useMemo(() => buildPeriod(preset, customFrom, customTo, new Date()), [preset, customFrom, customTo]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    const asOf = new Date().toISOString();
    void Promise.all([
      getDashboardSummary({ period: periodSpec.period, asOf }),
      getDashboardSummary({ period: periodSpec.period, comparisonPeriod: periodSpec.yoyPeriod, asOf }),
      getRevenueSeries({ period: periodSpec.period, asOf }),
      getActivitySeries({ period: periodSpec.period, asOf }),
      getPlanPopularity({ period: periodSpec.period, asOf }),
      listTenants(),
      listSubscriptions(),
      listPlans(true),
      listPromotions(),
    ])
      .then(([summary, yoySummary, revenueSeries, activitySeries, planPopularity, tenants, subscriptions, plans, promotions]) => {
        if (active) {
          setBundle({ summary, yoySummary, revenueSeries, activitySeries, planPopularity, tenants, subscriptions, plans, promotions });
        }
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [
    periodSpec, getDashboardSummary, getRevenueSeries, getActivitySeries,
    getPlanPopularity, listTenants, listSubscriptions, listPlans, listPromotions,
  ]);

  const analytics = useMemo(() => {
    if (!bundle) return null;
    const nowMs = Date.now();
    const planById = new Map(bundle.plans.map((plan) => [plan.id, plan]));
    const subscriptionByTenant = new Map(bundle.subscriptions.map((sub) => [sub.tenant_id, sub]));
    const counts: Record<SubscriptionState, number> = { ACTIVE: 0, TRIAL: 0, EXPIRED: 0, SUSPENDED: 0 };
    bundle.tenants.forEach((tenant) => { counts[getState(tenant, subscriptionByTenant.get(tenant.id))] += 1; });

    const revenueChartData = bundle.revenueSeries.map((pt) => ({
      ...pt,
      label: bucketLabel(pt.periodFrom, pt.periodTo),
      collected: pt.collectedFcfa ?? 0,
      refunded: pt.refundedFcfa ?? 0,
      pending: pt.pendingFcfa ?? 0,
    }));

    const activityChartData = bundle.activitySeries.map((pt) => ({
      ...pt,
      label: bucketLabel(pt.periodFrom, pt.periodTo),
      clients: pt.newClientCount ?? 0,
      subscriptions: pt.activeSubscriptionCount ?? 0,
      failedPayments: pt.failedPaymentCount ?? 0,
    }));

    const popularPlans = bundle.planPopularity
      .map((item) => ({ plan: planById.get(item.planId), count: item.subscriptionCount, shareBasisPoints: item.shareBasisPoints }))
      .filter((entry): entry is { plan: SubscriptionPlan; count: number; shareBasisPoints: number | null } => Boolean(entry.plan));

    const expiringTrials = bundle.subscriptions.filter((sub) => {
      if (!sub.endsAt || ['SUSPENDED', 'EXPIRED'].includes(sub.status)) return false;
      const end = Date.parse(sub.endsAt);
      return end >= nowMs && end <= nowMs + 30 * DAY_MS;
    }).sort((a, b) => (a.endsAt ?? '').localeCompare(b.endsAt ?? ''));

    const expiringPromos = bundle.promotions.filter((promo) => {
      if (promo.status !== 'ACTIVE' || !promo.endsAt) return false;
      const end = Date.parse(promo.endsAt);
      return end >= nowMs && end <= nowMs + 14 * DAY_MS;
    });

    const recentTenants = [...bundle.tenants].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

    const periodFromDate = bundle.summary.period.from.slice(0, 10);
    const periodToDate = new Date(Date.parse(bundle.summary.period.to) - 1).toISOString().slice(0, 10);
    const failedCount = bundle.summary.metrics.failedPaymentCount.value ?? 0;
    const netChange = bundle.summary.metrics.netCollectedFcfa.percentChange;

    const alerts: Array<{ id: string; tone: 'alerte' | 'attente'; title: string; detail: string; to: string }> = [];
    if (failedCount > 0) {
      alerts.push({
        id: 'failed-payments',
        tone: 'alerte',
        title: `${failedCount} paiement(s) échoué(s) sur la période`,
        detail: 'Consulter les transactions en échec pour identifier les clients concernés.',
        to: `/saas/payments?status=FAILED&from=${periodFromDate}&to=${periodToDate}`,
      });
    }
    if (netChange !== null && netChange <= -15) {
      alerts.push({
        id: 'revenue-drop',
        tone: 'alerte',
        title: `Baisse de ${Math.abs(netChange)} % de l’encaissé net`,
        detail: 'Écart significatif par rapport à la période précédente équivalente.',
        to: `/saas/payments?from=${periodFromDate}&to=${periodToDate}`,
      });
    }
    if (expiringTrials.length > 0) {
      alerts.push({
        id: 'expiring-trials',
        tone: 'attente',
        title: `${expiringTrials.length} essai(s) arrivant à échéance sous 30 jours`,
        detail: 'Suivre les comptes en essai avant expiration.',
        to: '/saas/tenants?status=TRIAL',
      });
    }
    if (counts.EXPIRED > 0) {
      alerts.push({
        id: 'expired-accounts',
        tone: 'attente',
        title: `${counts.EXPIRED} abonnement(s) expiré(s)`,
        detail: 'Ouvrir la liste des clients expirés.',
        to: '/saas/tenants?status=EXPIRED',
      });
    }
    if (expiringPromos.length > 0) {
      alerts.push({
        id: 'expiring-promos',
        tone: 'attente',
        title: `${expiringPromos.length} promotion(s) arrivent à expiration sous 14 jours`,
        detail: 'Vérifier les dates et limites de renouvellement.',
        to: '/saas/promotions',
      });
    }

    return {
      counts, revenueChartData, activityChartData, popularPlans, expiringTrials,
      recentTenants, subscriptionByTenant, planById, alerts, periodFromDate, periodToDate,
    };
  }, [bundle]);

  const metrics = bundle?.summary.metrics;
  const yoyMetrics = bundle?.yoySummary.metrics;

  return (
    <main className="mx-auto w-full max-w-7xl min-w-0 space-y-6 overflow-x-clip pb-10" aria-busy={loading}>
      <header className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold text-primaire">Administration SamaPlace</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-encre sm:text-3xl">Vue d’ensemble</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-encre-douce">
              Pilotage de la plateforme, encaissements séparés par statut et comparaison de périodes ({TIME_ZONE}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="dashboard-period">Période d’analyse</label>
            <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-bordure bg-carte px-3 text-sm text-encre">
              <CalendarDays size={16} className="text-encre-douce" aria-hidden="true" />
              <select
                id="dashboard-period"
                value={preset}
                onChange={(event) => setPreset(event.target.value as PeriodPreset)}
                className="bg-transparent font-semibold text-encre outline-none"
              >
                <option value="7d">7 derniers jours</option>
                <option value="30d">30 derniers jours</option>
                <option value="month">Mois en cours</option>
                <option value="quarter">Trimestre en cours</option>
                <option value="year">Année en cours</option>
                <option value="custom">Plage personnalisée</option>
              </select>
            </span>
            {preset === 'custom' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  aria-label="Date de début"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-11 rounded-xl border border-bordure bg-carte px-3 text-sm text-encre"
                />
                <input
                  type="date"
                  aria-label="Date de fin"
                  value={customTo}
                  min={customFrom}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-11 rounded-xl border border-bordure bg-carte px-3 text-sm text-encre"
                />
              </div>
            )}
            <Link to="/saas/plans" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primaire px-4 text-sm font-bold text-sur-primaire no-underline transition hover:bg-primaire-appuye">
              <Plus size={17} aria-hidden="true" /> Nouvelle offre
            </Link>
          </div>
        </div>
        {bundle && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-bordure pt-3 text-xs text-encre-douce">
            <span>Période : {formatDate(bundle.summary.period.from)} → {formatDate(new Date(Date.parse(bundle.summary.period.to) - 1).toISOString())}</span>
            <span>Fuseau : {bundle.summary.period.timeZone}</span>
            <span>Mise à jour : {formatDateTime(bundle.summary.asOf)}</span>
            {periodSpec.isPartial && (
              <span className="rounded-full bg-attente-doux px-2 py-0.5 font-semibold text-attente">
                Période en cours (comparaison sur durée écoulée)
              </span>
            )}
          </div>
        )}
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">Le tableau de bord n’a pas pu charger les données de la plateforme.</Message>}
      {loading && !bundle && (
        <section aria-label="Chargement des indicateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} forme="carte" className="h-36" />)}
        </section>
      )}

      {bundle && analytics && metrics && yoyMetrics && (
        <>
          <section aria-label="Indicateurs financiers" className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            <StatCard
              label="Encaissé net (démo)"
              metric={metrics.netCollectedFcfa}
              yoyMetric={yoyMetrics.netCollectedFcfa}
              caption={`Brut ${formatMoney(metrics.collectedFcfa.value ?? 0)} FCFA · Remb. ${formatMoney(metrics.refundedFcfa.value ?? 0)} FCFA`}
              icon={<CreditCard size={20} />}
              to={`/saas/payments?status=SUCCEEDED&from=${analytics.periodFromDate}&to=${analytics.periodToDate}`}
            />
            <StatCard
              label="Paiements en attente"
              metric={metrics.pendingFcfa}
              yoyMetric={yoyMetrics.pendingFcfa}
              caption="Transactions PENDING (hors encaissements)"
              icon={<Clock3 size={20} />}
              tone="text-attente"
              to={`/saas/payments?status=PENDING&from=${analytics.periodFromDate}&to=${analytics.periodToDate}`}
            />
            <StatCard
              label="Montants facturés"
              metric={metrics.invoicedFcfa}
              caption="Aucune source de facturation émise en L1"
              icon={<Info size={20} />}
              tone="text-encre-douce"
            />
            <StatCard
              label="Paiements échoués"
              metric={metrics.failedPaymentCount}
              yoyMetric={yoyMetrics.failedPaymentCount}
              caption="Ouvrir les transactions FAILED"
              icon={<AlertTriangle size={20} />}
              tone="text-alerte"
              to={`/saas/payments?status=FAILED&from=${analytics.periodFromDate}&to=${analytics.periodToDate}`}
            />
          </section>

          <section aria-label="Indicateurs clients et abonnements" className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            <StatCard
              label="Clients actifs"
              metric={metrics.activeClientCount}
              caption={`${metrics.newClientCount.value ?? 0} nouveau(x) sur la période · ${bundle.tenants.length} total`}
              icon={<Building2 size={20} />}
              tone="text-succes-texte"
              to="/saas/tenants?status=ACTIVE"
            />
            <StatCard
              label="Nouveaux clients"
              metric={metrics.newClientCount}
              yoyMetric={yoyMetrics.newClientCount}
              caption="Inscriptions créées dans l’intervalle [début, fin)"
              icon={<Users size={20} />}
              tone="text-primaire"
              to="/saas/tenants"
            />
            <StatCard
              label="Abonnements actifs"
              metric={metrics.activeSubscriptionCount}
              caption={`${metrics.trialSubscriptionCount.value ?? 0} essai(s) actif(s) · ${analytics.expiringTrials.length} échéance(s) 30j`}
              icon={<CheckCircle2 size={20} />}
              tone="text-succes-texte"
              to="/saas/tenants?status=ACTIVE"
            />
            <StatCard
              label="Renouvellements / Résiliations"
              metric={metrics.renewalCount}
              caption={`Résiliations : ${metrics.cancellationCount.value ?? 'Indisponible'} · Taux : indisponible`}
              icon={<RefreshCw size={20} />}
              tone="text-encre-douce"
            />
          </section>

          {analytics.alerts.length > 0 && (
            <section aria-label="Alertes exploitables" className="grid gap-3 md:grid-cols-2">
              {analytics.alerts.map((alert) => (
                <Link
                  key={alert.id}
                  to={alert.to}
                  className="block rounded-2xl border border-bordure bg-carte p-4 text-inherit no-underline transition hover:border-primaire/40 hover:shadow-carte"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-sm font-bold ${alert.tone === 'alerte' ? 'text-alerte' : 'text-attente'}`}>
                        {alert.title}
                      </p>
                      <p className="mt-1 text-xs text-encre-douce">{alert.detail}</p>
                    </div>
                    <ArrowUpRight size={17} className="shrink-0 text-encre-douce" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </section>
          )}

          <section aria-label="Graphiques de performance" className="grid min-w-0 gap-5 xl:grid-cols-2">
            <Card as="section" className="min-w-0 overflow-hidden p-5 sm:p-6" aria-labelledby="revenue-title">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Finance</p>
                  <h2 id="revenue-title" className="mt-1 text-lg font-bold text-encre sm:text-xl">Encaissements, remboursements et attente</h2>
                  <p className="mt-1 text-sm text-encre-douce">Cliquer sur un point ouvre les paiements de la période (XOF · démo).</p>
                </div>
                <Link to="/saas/payments" aria-label="Voir les paiements" title="Voir les paiements" className="grid size-10 shrink-0 place-items-center rounded-xl border border-bordure text-encre-douce transition hover:bg-fond hover:text-primaire">
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 h-[260px] w-full" role="img" aria-label="Évolution des montants encaissés, remboursés et en attente">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={analytics.revenueChartData}
                    margin={{ top: 12, right: 12, bottom: 2, left: 0 }}
                    onClick={(state) => {
                      const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                      const pt = analytics.revenueChartData[idx];
                      if (pt) {
                        navigate(`/saas/payments?from=${pt.periodFrom.slice(0, 10)}&to=${new Date(Date.parse(pt.periodTo) - 1).toISOString().slice(0, 10)}`);
                      }
                    }}
                  >
                    <defs>
                      <linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3478df" stopOpacity={0.24} />
                        <stop offset="95%" stopColor="#3478df" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 11 }} dy={8} minTickGap={14} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} tickFormatter={(value: number) => formatMoney(value, true)} width={48} />
                    <Tooltip formatter={(value) => [`${formatMoney(Number(value))} FCFA`]} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                    <Area type="monotone" dataKey="collected" name="Encaissé brut" stroke="#3478df" strokeWidth={2.5} fill="url(#adminRevenueFill)" />
                    <Area type="monotone" dataKey="pending" name="En attente" stroke="#e1a43a" strokeWidth={2} fill="none" />
                    <Area type="monotone" dataKey="refunded" name="Remboursé" stroke="#e07861" strokeWidth={2} fill="none" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card as="section" className="min-w-0 overflow-hidden p-5 sm:p-6" aria-label="Activité de la plateforme">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Activité</p>
                <h2 className="mt-1 text-lg font-bold text-encre">Nouveaux clients, abonnements et échecs</h2>
                <p className="mt-1 text-sm text-encre-douce">Cliquer sur une barre ouvre les paiements échoués de l’intervalle.</p>
              </div>
              <div className="mt-4 h-[260px] w-full" role="img" aria-label="Nouveaux clients, abonnements actifs et paiements échoués">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.activityChartData}
                    margin={{ top: 8, right: 8, bottom: 2, left: -22 }}
                    barGap={4}
                    onClick={(state) => {
                      const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                      const pt = analytics.activityChartData[idx];
                      if (pt) {
                        navigate(`/saas/payments?status=FAILED&from=${pt.periodFrom.slice(0, 10)}&to=${new Date(Date.parse(pt.periodTo) - 1).toISOString().slice(0, 10)}`);
                      }
                    }}
                  >
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} dy={7} minTickGap={10} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} />
                    <Tooltip cursor={{ fill: '#f3f6fa' }} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                    <Bar dataKey="clients" name="Nouveaux clients" fill="#3478df" radius={[5, 5, 0, 0]} maxBarSize={16} />
                    <Bar dataKey="subscriptions" name="Abonnements actifs" fill="#a7c5fa" radius={[5, 5, 0, 0]} maxBarSize={16} />
                    <Bar dataKey="failedPayments" name="Paiements échoués" fill="#e07861" radius={[5, 5, 0, 0]} maxBarSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </section>

          <section aria-label="Analyses complémentaires" className="grid min-w-0 gap-5 xl:grid-cols-2">
            <Card as="section" className="min-w-0 overflow-hidden p-5 sm:p-6" aria-labelledby="plans-title">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Offres populaires</p>
                  <h2 id="plans-title" className="mt-1 text-lg font-bold text-encre">Répartition des abonnements actifs</h2>
                  <p className="mt-1 text-xs text-encre-douce">Hors essais gratuits ({metrics.trialSubscriptionCount.value ?? 0} essai(s) comptés à part).</p>
                </div>
                <BarChart3 size={19} className="text-primaire" aria-hidden="true" />
              </div>
              {analytics.popularPlans.length ? (
                <>
                  <div className="mt-3 h-[190px] w-full" role="img" aria-label="Répartition des abonnements actifs par offre">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.popularPlans.map(({ plan, count }) => ({ id: plan.id, name: plan.name, count }))}
                          dataKey="count"
                          nameKey="name"
                          innerRadius={54}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="none"
                          onClick={(_entry, index) => {
                            const selected = analytics.popularPlans[index];
                            if (selected) navigate(`/saas/tenants?planId=${selected.plan.id}`);
                          }}
                        >
                          {analytics.popularPlans.map(({ plan }, index) => (
                            <Cell key={plan.id} fill={PLAN_COLORS[index % PLAN_COLORS.length]} className="cursor-pointer" />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${Number(value)} abonnement(s)`, 'Actifs']} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
                        <Legend verticalAlign="bottom" height={25} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ol className="mt-2 space-y-3">
                    {analytics.popularPlans.map(({ plan, count, shareBasisPoints }, index) => {
                      const share = shareBasisPoints !== null ? Math.round(shareBasisPoints / 100) : 0;
                      return (
                        <li key={plan.id}>
                          <Link to={`/saas/tenants?planId=${plan.id}`} className="block rounded-xl p-1.5 text-inherit no-underline transition hover:bg-fond">
                            <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: PLAN_COLORS[index % PLAN_COLORS.length] }} />
                                <span className="truncate font-semibold text-encre">{plan.name}</span>
                              </span>
                              <span className="shrink-0 text-xs text-encre-douce">{count} · {share} %</span>
                            </div>
                            <p className="ml-5 mt-1 text-xs text-encre-douce">{formatMoney(plan.priceFcfa)} FCFA / {plan.billingPeriod === 'YEARLY' ? 'an' : 'mois'}</p>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : (
                <p className="mt-5 rounded-xl bg-fond p-4 text-sm text-encre-douce">Aucun abonnement actif à la date d’analyse.</p>
              )}
            </Card>

            <Card as="section" className="min-w-0 overflow-hidden p-5 sm:p-6" aria-labelledby="health-title">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Santé des comptes</p>
                  <h2 id="health-title" className="mt-1 text-lg font-bold text-encre">État des clients</h2>
                </div>
                <Building2 size={19} className="text-primaire" aria-hidden="true" />
              </div>
              <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-fond" role="img" aria-label={STATES.map((state) => `${analytics.counts[state]} ${STATE_LABELS[state].toLowerCase()}`).join(', ')}>
                {STATES.map((state) => (
                  <span key={state} className="transition-[width] duration-500" style={{ width: `${bundle.tenants.length ? (analytics.counts[state] / bundle.tenants.length) * 100 : 0}%`, backgroundColor: STATE_COLORS[state] }} />
                ))}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">
                {STATES.map((state) => (
                  <li key={state} className="text-xs">
                    <Link to={`/saas/tenants?status=${state}`} className="flex items-center gap-2 rounded-lg text-encre-douce no-underline hover:text-primaire focus-visible:outline-2 focus-visible:outline-primaire">
                      <i className="size-2 rounded-full" style={{ backgroundColor: STATE_COLORS[state] }} />
                      <span>{STATE_LABELS[state]}</span>
                      <strong className="ml-auto text-encre">{analytics.counts[state]}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
              {analytics.expiringTrials.length > 0 && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <Clock3 size={15} aria-hidden="true" /> Échéances à surveiller (30 jours)
                  </div>
                  <ul className="mt-2 space-y-2">
                    {analytics.expiringTrials.slice(0, 4).map((subscription) => {
                      const tenant = bundle.tenants.find((item) => item.id === subscription.tenant_id);
                      return (
                        <li key={subscription.id} className="flex items-center justify-between gap-3 text-xs">
                          <Link to={`/saas/tenants/${subscription.tenant_id}`} className="truncate font-medium text-amber-950 no-underline hover:underline">
                            {tenant?.name ?? 'Client'}
                          </Link>
                          <time className="shrink-0 text-amber-800" dateTime={subscription.endsAt ?? undefined}>
                            {subscription.endsAt ? formatDate(subscription.endsAt) : ''}
                          </time>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              <Link to="/saas/tenants" aria-label="Explorer les clients" title="Explorer les clients" className="mt-4 grid size-10 place-items-center rounded-xl text-primaire transition hover:bg-accent-doux">
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </Card>
          </section>

          <Card as="section" className="overflow-hidden" aria-labelledby="recent-clients-title">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bordure px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Activité récente</p>
                <h2 id="recent-clients-title" className="mt-1 text-lg font-bold text-encre">Derniers clients</h2>
              </div>
              <Link to="/saas/tenants" aria-label="Tous les clients" title="Tous les clients" className="grid size-10 place-items-center rounded-xl border border-bordure text-encre-douce transition hover:bg-fond hover:text-primaire">
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {analytics.recentTenants.length === 0 ? (
              <div className="p-6 text-sm text-encre-douce">Aucun client n’est encore enregistré.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead className="bg-fond/70 text-xs uppercase tracking-wide text-encre-douce">
                    <tr>
                      <th className="px-5 py-3 font-semibold sm:px-6">Client</th>
                      <th className="px-4 py-3 font-semibold">Localité</th>
                      <th className="px-4 py-3 font-semibold">Offre</th>
                      <th className="px-4 py-3 font-semibold">Inscription</th>
                      <th className="px-5 py-3 text-right font-semibold sm:px-6">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bordure">
                    {analytics.recentTenants.map((tenant) => {
                      const subscription = analytics.subscriptionByTenant.get(tenant.id);
                      const state = getState(tenant, subscription);
                      const plan = subscription ? analytics.planById.get(subscription.planId) : undefined;
                      return (
                        <tr key={tenant.id} className="transition-colors hover:bg-fond/60">
                          <td className="px-5 py-4 sm:px-6">
                            <Link to={`/saas/tenants/${tenant.id}`} className="flex items-center gap-3 font-semibold text-encre no-underline hover:text-primaire">
                              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-doux text-xs font-bold text-primaire">
                                {tenant.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                              </span>
                              <span className="max-w-64 truncate">{tenant.name}</span>
                            </Link>
                          </td>
                          <td className="px-4 py-4 text-encre-douce">{tenant.region ?? '—'}</td>
                          <td className="px-4 py-4 text-encre-douce">{plan?.name ?? tenant.plan}</td>
                          <td className="px-4 py-4 text-encre-douce">{formatDate(tenant.createdAt)}</td>
                          <td className="px-5 py-4 text-right sm:px-6">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATE_BADGES[state]}`}>
                              {STATE_LABELS[state]}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <p className="flex items-center gap-2 px-1 text-xs text-encre-douce">
            <Info size={14} className="shrink-0" aria-hidden="true" />
            <span>Données de démonstration : les encaissements affichés sont simulés depuis le jeu de transactions de test.</span>
          </p>
        </>
      )}
    </main>
  );
}
