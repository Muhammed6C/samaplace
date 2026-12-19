import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Building2, CalendarDays,
  CheckCircle2, Clock3, CreditCard, Info, Plus, Users,
} from 'lucide-react';
import type { SubscriptionPlan, Tenant, TenantSubscription } from '@core/contracts/domain-types';
import { adminDashboardDemoRevenue } from '@data/platform/admin-dashboard-demo';
import { Card, Message, Skeleton } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type DashboardData = { tenants: Tenant[]; subscriptions: TenantSubscription[]; plans: SubscriptionPlan[] };
type Range = 6 | 12;
type MonthPoint = { key: string; label: string; revenue: number; mrr: number; clients: number; subscriptions: number; failedPayments: number; successfulPayments: number };
type SubscriptionState = 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';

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
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(value));
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function makeMonthPoints(data: DashboardData, range: Range, now: Date): MonthPoint[] {
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
  const revenueByMonth = new Map(adminDashboardDemoRevenue.map((entry) => [entry.monthKey, entry]));
  const activeTenantIds = new Set(data.tenants.filter((tenant) => tenant.status === 'ACTIVE').map((tenant) => tenant.id));
  return Array.from({ length: range }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - range + index + 1, 1);
    const key = monthKey(date);
    const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    const subscriptions = data.subscriptions.filter((subscription) => {
      const started = new Date(subscription.startsAt) < nextMonth;
      const notEnded = !subscription.endsAt || new Date(subscription.endsAt) >= date;
      return subscription.status === 'ACTIVE' && activeTenantIds.has(subscription.tenant_id) && started && notEnded;
    });
    const mrr = subscriptions.reduce((total, subscription) => {
      const plan = planById.get(subscription.planId);
      if (!plan) return total;
      return total + (plan.billingPeriod === 'YEARLY' ? plan.priceFcfa / 12 : plan.priceFcfa);
    }, 0);
    return {
      key,
      label: new Intl.DateTimeFormat('fr-SN', { month: 'short', year: '2-digit' }).format(date).replace('.', ''),
      revenue: revenueByMonth.get(key)?.collectedFcfa ?? 0,
      mrr,
      clients: data.tenants.filter((tenant) => monthKey(new Date(tenant.createdAt)) === key).length,
      subscriptions: data.subscriptions.filter((subscription) => monthKey(new Date(subscription.createdAt)) === key).length,
      failedPayments: revenueByMonth.get(key)?.failedPayments ?? 0,
      successfulPayments: revenueByMonth.get(key)?.successfulPayments ?? 0,
    };
  });
}

function StatCard({ label, value, change, caption, icon, tone = 'text-primaire' }: {
  label: string; value: string; change?: number; caption: string; icon: ReactNode; tone?: string;
}) {
  return (
    <Card as="section" className="relative overflow-hidden p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-encre-douce">{label}</p>
          <p className="mt-3 truncate text-2xl font-bold tracking-tight text-encre sm:text-3xl">{value}</p>
        </div>
        <span className={`rounded-2xl bg-accent-doux p-3 ${tone}`} aria-hidden="true">{icon}</span>
      </div>
      <div className="mt-4 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1">
        {change !== undefined && <ChangePill value={change} />}
        <span className="text-xs text-encre-douce">{caption}</span>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-1 bg-primaire/10" aria-hidden="true" />
    </Card>
  );
}

function ChangePill({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-bold ${positive ? 'bg-succes-doux text-succes-texte' : 'bg-alerte-doux text-alerte'}`}>
      {positive ? <ArrowUpRight size={13} aria-hidden="true" /> : <ArrowDownRight size={13} aria-hidden="true" />}
      {Math.abs(value)} %
    </span>
  );
}

function RevenueChart({ points }: { points: MonthPoint[] }) {
  return (
    <div className="mt-5">
      <div className="flex items-center gap-2 text-xs font-medium text-encre-douce"><span className="size-2.5 rounded-full bg-primaire" aria-hidden="true" /> Chiffre d’affaires encaissé</div>
      <div className="mt-3 h-[260px] w-full" role="img" aria-label="Évolution mensuelle du chiffre d’affaires encaissé dans les données de démonstration">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 2, left: 0 }}>
            <defs><linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3478df" stopOpacity={0.24} /><stop offset="95%" stopColor="#3478df" stopOpacity={0.01} /></linearGradient></defs>
            <CartesianGrid stroke="#e9eef5" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 11 }} dy={8} minTickGap={14} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} tickFormatter={(value: number) => formatMoney(value, true)} width={48} />
            <Tooltip formatter={(value) => [`${formatMoney(Number(value))} FCFA`, 'CA encaissé (démo)']} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" stroke="#3478df" strokeWidth={3} fill="url(#adminRevenueFill)" activeDot={{ r: 6, strokeWidth: 3, stroke: '#fff' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-xs text-encre-douce">Encaissements mensuels de démonstration, en FCFA.</p>
    </div>
  );
}

function ActivityChart({ points }: { points: MonthPoint[] }) {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-sm font-bold text-encre">Activité de la plateforme</p><p className="mt-1 text-xs text-encre-douce">Nouveaux clients, abonnements et échecs de paiement</p></div>
      </div>
      <div className="mt-3 h-[180px] w-full" role="img" aria-label="Nouveaux clients et abonnements enregistrés par mois">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 8, bottom: 2, left: -22 }} barGap={4}>
            <CartesianGrid stroke="#e9eef5" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} dy={7} minTickGap={10} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8290a3', fontSize: 10 }} />
            <Tooltip cursor={{ fill: '#f3f6fa' }} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
            <Bar dataKey="clients" name="Clients" fill="#3478df" radius={[5, 5, 0, 0]} maxBarSize={16} />
            <Bar dataKey="subscriptions" name="Abonnements" fill="#a7c5fa" radius={[5, 5, 0, 0]} maxBarSize={16} />
            <Bar dataKey="failedPayments" name="Paiements échoués" fill="#e07861" radius={[5, 5, 0, 0]} maxBarSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function SaasConsolePage() {
  const { listTenants, listSubscriptions, listPlans } = useSaasTenants();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState(false);
  const [range, setRange] = useState<Range>(6);

  useEffect(() => {
    let active = true;
    void Promise.all([listTenants(), listSubscriptions(), listPlans(true)])
      .then(([tenants, subscriptions, plans]) => { if (active) setData({ tenants, subscriptions, plans }); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [listTenants, listSubscriptions, listPlans]);

  const analytics = useMemo(() => {
    if (!data) return null;
    const now = new Date();
    const points = makeMonthPoints(data, range, now);
    const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
    const subscriptionByTenant = new Map(data.subscriptions.map((subscription) => [subscription.tenant_id, subscription]));
    const activeTenantIds = new Set(data.tenants.filter((tenant) => tenant.status === 'ACTIVE').map((tenant) => tenant.id));
    const counts: Record<SubscriptionState, number> = { ACTIVE: 0, TRIAL: 0, EXPIRED: 0, SUSPENDED: 0 };
    data.tenants.forEach((tenant) => { counts[getState(tenant, subscriptionByTenant.get(tenant.id))] += 1; });

    const start = new Date(now.getFullYear(), now.getMonth() - range + 1, 1);
    const previousStart = new Date(start.getFullYear(), start.getMonth() - range, 1);
    const currentClients = data.tenants.filter((tenant) => new Date(tenant.createdAt) >= start && new Date(tenant.createdAt) <= now).length;
    const previousClients = data.tenants.filter((tenant) => {
      const createdAt = new Date(tenant.createdAt);
      return createdAt >= previousStart && createdAt < start;
    }).length;
    const clientChange = previousClients ? Math.round(((currentClients - previousClients) / previousClients) * 100) : undefined;
    const currentRevenue = points[points.length - 1]?.revenue ?? 0;
    const previousRevenue = points[points.length - 2]?.revenue ?? 0;
    const revenueChange = previousRevenue ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 100) : undefined;
    const currentMrr = points[points.length - 1]?.mrr ?? 0;
    const previousMrr = points[points.length - 2]?.mrr ?? 0;
    const mrrChange = previousMrr ? Math.round(((currentMrr - previousMrr) / previousMrr) * 100) : undefined;
    const currentPayments = points[points.length - 1]?.successfulPayments ?? 0;
    const activeSubscriptions = data.subscriptions.filter((subscription) => subscription.status === 'ACTIVE' && activeTenantIds.has(subscription.tenant_id)).length;
    const topPlans = data.subscriptions.reduce<Record<string, number>>((totals, subscription) => {
      totals[subscription.planId] = (totals[subscription.planId] ?? 0) + 1;
      return totals;
    }, {});
    const popularPlans = Object.entries(topPlans)
      .map(([planId, count]) => ({ plan: planById.get(planId), count }))
      .filter((entry): entry is { plan: SubscriptionPlan; count: number } => Boolean(entry.plan))
      .sort((left, right) => right.count - left.count)
      .slice(0, 3);
    const expiring = data.subscriptions.filter((subscription) => {
      if (!subscription.endsAt || ['SUSPENDED', 'EXPIRED'].includes(subscription.status)) return false;
      const end = new Date(subscription.endsAt).getTime();
      return end >= now.getTime() && end <= now.getTime() + 30 * 86400000;
    }).sort((a, b) => (a.endsAt ?? '').localeCompare(b.endsAt ?? ''));
    const recentTenants = [...data.tenants].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

    return { points, counts, clientChange, revenueChange, currentRevenue, currentPayments, mrrChange, currentMrr, activeSubscriptions, currentClients, popularPlans, expiring, recentTenants, subscriptionByTenant, planById };
  }, [data, range]);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 pb-10" aria-busy={!data && !error}>
      <header className="rounded-2xl border border-bordure bg-carte p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primaire">Administration SamaPlace</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-encre sm:text-3xl">Vue d’ensemble</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-encre-douce">Les indicateurs de la plateforme, enrichis avec des comptes de démonstration répartis dans les régions du Sénégal.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="dashboard-period">Période d’analyse</label>
            <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-bordure bg-carte px-3 text-sm text-encre"><CalendarDays size={16} className="text-encre-douce" aria-hidden="true" /><select id="dashboard-period" value={range} onChange={(event) => setRange(Number(event.target.value) as Range)} className="bg-transparent font-semibold text-encre outline-none"><option value={6}>6 derniers mois</option><option value={12}>12 derniers mois</option></select></span>
            <Link to="/saas/plans" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primaire px-4 text-sm font-bold text-sur-primaire no-underline transition hover:bg-primaire-appuye"><Plus size={17} aria-hidden="true" /> Nouvelle offre</Link>
          </div>
        </div>
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">Le tableau de bord n’a pas pu charger les données de la plateforme.</Message>}
      {!data && !error && <section aria-label="Chargement des indicateurs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} forme="carte" className="h-36" />)}</section>}

      {data && analytics && <>
        <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Chiffre d’affaires encaissé" value={`${formatMoney(analytics.currentRevenue)} FCFA`} change={analytics.revenueChange} caption={`${analytics.currentPayments} paiements démo · vs mois passé`} icon={<CreditCard size={20} />} />
          <StatCard label="Revenu récurrent estimé" value={`${formatMoney(analytics.currentMrr)} FCFA`} change={analytics.mrrChange} caption="selon les tarifs des offres" icon={<CreditCard size={20} />} />
          <StatCard label="Nouveaux clients" value={String(analytics.currentClients)} change={analytics.clientChange} caption={`sur la période · ${data.tenants.length} au total`} icon={<Users size={20} />} tone="text-succes-texte" />
          <StatCard label="Abonnements actifs" value={String(analytics.activeSubscriptions)} caption={`${analytics.counts.TRIAL} compte${analytics.counts.TRIAL > 1 ? 's' : ''} en période d’essai`} icon={<CheckCircle2 size={20} />} tone="text-succes-texte" />
          <StatCard label="En période d’essai" value={String(analytics.counts.TRIAL)} caption={`${analytics.expiring.length} échéance${analytics.expiring.length === 1 ? '' : 's'} dans les 30 jours`} icon={<Clock3 size={20} />} tone="text-attente" />
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(19rem,.8fr)]">
          <Card as="section" className="p-5 sm:p-6" aria-labelledby="revenue-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Performance financière</p><h2 id="revenue-title" className="mt-1 text-lg font-bold text-encre sm:text-xl">Chiffre d’affaires encaissé</h2><p className="mt-1 text-sm text-encre-douce">Évolution des encaissements mensuels en FCFA · données fictives</p></div>
              <Link to="/saas/tenants" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-bordure px-3 text-xs font-semibold text-encre no-underline transition hover:bg-fond">Voir les clients <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <RevenueChart points={analytics.points} />
            <ActivityChart points={analytics.points} />
          </Card>

          <div className="grid content-start gap-5">
            <Card as="section" className="p-5 sm:p-6" aria-labelledby="plans-title">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Offres populaires</p><h2 id="plans-title" className="mt-1 text-lg font-bold text-encre">Répartition des abonnements</h2></div><BarChart3 size={19} className="text-primaire" aria-hidden="true" /></div>
              {analytics.popularPlans.length ? <>
                <div className="mt-3 h-[190px] w-full" role="img" aria-label="Répartition des clients par offre d’abonnement">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics.popularPlans.map(({ plan, count }) => ({ name: plan.name, count }))} dataKey="count" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="none" animationDuration={650}>
                        {analytics.popularPlans.map(({ plan }, index) => <Cell key={plan.id} fill={PLAN_COLORS[index % PLAN_COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value) => [`${Number(value)} abonnement${Number(value) > 1 ? 's' : ''}`, 'Souscriptions']} contentStyle={{ border: '1px solid #e5eaf1', borderRadius: 14, boxShadow: '0 12px 32px -18px rgba(15, 35, 68, .35)', fontSize: 12 }} />
                      <Legend verticalAlign="bottom" height={25} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ol className="mt-2 space-y-3">{analytics.popularPlans.slice(0, 3).map(({ plan, count }, index) => {
                const share = Math.round((count / Math.max(1, data.subscriptions.length)) * 100);
                return <li key={plan.id}><div className="flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2.5"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: PLAN_COLORS[index % PLAN_COLORS.length] }} /><span className="truncate font-semibold text-encre">{plan.name}</span></span><span className="shrink-0 text-xs text-encre-douce">{count} · {share} %</span></div><p className="ml-5 mt-1 text-xs text-encre-douce">{formatMoney(plan.priceFcfa)} FCFA / {plan.billingPeriod === 'YEARLY' ? 'an' : 'mois'}</p></li>;
              })}</ol>
              </> : <p className="mt-5 rounded-xl bg-fond p-4 text-sm text-encre-douce">Aucun abonnement enregistré pour le moment.</p>}
              <Link to="/saas/plans" className="mt-5 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primaire no-underline hover:underline">Gérer les offres <ArrowRight size={15} aria-hidden="true" /></Link>
            </Card>

            <Card as="section" className="p-5 sm:p-6" aria-labelledby="health-title">
              <div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Santé des comptes</p><h2 id="health-title" className="mt-1 text-lg font-bold text-encre">État des clients</h2></div><Building2 size={19} className="text-primaire" aria-hidden="true" /></div>
              <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-fond" role="img" aria-label={STATES.map((state) => `${analytics.counts[state]} ${STATE_LABELS[state].toLowerCase()}`).join(', ')}>
                {STATES.map((state) => <span key={state} className="transition-[width] duration-500" style={{ width: `${data.tenants.length ? analytics.counts[state] / data.tenants.length * 100 : 0}%`, backgroundColor: STATE_COLORS[state] }} />)}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">{STATES.map((state) => <li key={state} className="flex items-center gap-2 text-xs text-encre-douce"><i className="size-2 rounded-full" style={{ backgroundColor: STATE_COLORS[state] }} /><span>{STATE_LABELS[state]}</span><strong className="ml-auto text-encre">{analytics.counts[state]}</strong></li>)}</ul>
              {analytics.expiring.length > 0 && <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5"><div className="flex items-center gap-2 text-xs font-bold text-amber-900"><Clock3 size={15} aria-hidden="true" /> Échéances à surveiller</div><ul className="mt-2 space-y-2">{analytics.expiring.slice(0, 3).map((subscription) => {
                const tenant = data.tenants.find((item) => item.id === subscription.tenant_id);
                return <li key={subscription.id} className="flex items-center justify-between gap-3 text-xs"><span className="truncate text-amber-950">{tenant?.name ?? 'Client'}</span><time className="shrink-0 text-amber-800" dateTime={subscription.endsAt ?? undefined}>{subscription.endsAt ? formatDate(subscription.endsAt) : ''}</time></li>;
              })}</ul></div>}
              <Link to="/saas/tenants" className="mt-4 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primaire no-underline hover:underline">Explorer les clients <ArrowRight size={15} aria-hidden="true" /></Link>
            </Card>
          </div>
        </div>

        <Card as="section" className="overflow-hidden" aria-labelledby="recent-clients-title">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bordure px-5 py-4 sm:px-6">
            <div><p className="text-xs font-bold uppercase tracking-[.12em] text-primaire">Activité récente</p><h2 id="recent-clients-title" className="mt-1 text-lg font-bold text-encre">Derniers clients</h2></div>
            <Link to="/saas/tenants" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-bordure px-3 text-sm font-semibold text-encre no-underline transition hover:bg-fond">Tous les clients <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          {analytics.recentTenants.length === 0 ? <div className="p-6 text-sm text-encre-douce">Aucun client n’est encore enregistré.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left text-sm"><thead className="bg-fond/70 text-xs uppercase tracking-wide text-encre-douce"><tr><th className="px-5 py-3 font-semibold sm:px-6">Client</th><th className="px-4 py-3 font-semibold">Localité</th><th className="px-4 py-3 font-semibold">Offre</th><th className="px-4 py-3 font-semibold">Inscription</th><th className="px-5 py-3 text-right font-semibold sm:px-6">Statut</th></tr></thead><tbody className="divide-y divide-bordure">{analytics.recentTenants.map((tenant) => {
            const subscription = analytics.subscriptionByTenant.get(tenant.id);
            const state = getState(tenant, subscription);
            const plan = subscription ? analytics.planById.get(subscription.planId) : undefined;
            return <tr key={tenant.id} className="transition-colors hover:bg-fond/60"><td className="px-5 py-4 sm:px-6"><Link to={`/saas/tenants/${tenant.id}`} className="flex items-center gap-3 font-semibold text-encre no-underline hover:text-primaire"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-doux text-xs font-bold text-primaire">{tenant.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="max-w-64 truncate">{tenant.name}</span></Link></td><td className="px-4 py-4 text-encre-douce">{tenant.region ?? '—'}</td><td className="px-4 py-4 text-encre-douce">{plan?.name ?? tenant.plan}</td><td className="px-4 py-4 text-encre-douce">{formatDate(tenant.createdAt)}</td><td className="px-5 py-4 text-right sm:px-6"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATE_BADGES[state]}`}>{STATE_LABELS[state]}</span></td></tr>;
          })}</tbody></table></div>}
        </Card>

        <p className="flex items-start gap-2 px-1 text-xs leading-5 text-encre-douce"><Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> Les comptes suffixés « Démo » et les encaissements affichés sont fictifs. Le revenu récurrent est estimé à partir des abonnements actifs et du tarif courant des offres ; il ne représente pas les paiements réellement encaissés.</p>
      </>}
    </main>
  );
}
