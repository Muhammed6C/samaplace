import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Clock3, CreditCard, PauseCircle, Users } from 'lucide-react';
import type { SubscriptionPlan, Tenant, TenantSubscription } from '@core/contracts/domain-types';
import { Card, Message, Skeleton } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type DashboardData = {
  tenants: Tenant[];
  subscriptions: TenantSubscription[];
  plans: SubscriptionPlan[];
};

type SubscriptionState = 'TRIAL' | 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';

const STATE_LABELS: Record<SubscriptionState, string> = {
  TRIAL: 'En essai',
  ACTIVE: 'Actif',
  EXPIRED: 'Expiré',
  SUSPENDED: 'Suspendu',
};

const STATE_CLASSES: Record<SubscriptionState, string> = {
  TRIAL: 'bg-attente-doux text-attente',
  ACTIVE: 'bg-succes-doux text-succes-texte',
  EXPIRED: 'bg-alerte-doux text-alerte',
  SUSPENDED: 'bg-ardoise-100 text-encre-douce',
};

function subscriptionState(tenant: Tenant, subscription?: TenantSubscription): SubscriptionState {
  if (tenant.status === 'SUSPENDED' || subscription?.status === 'SUSPENDED') return 'SUSPENDED';
  return subscription?.status ?? 'ACTIVE';
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(value));
}

function StatCard({ label, count, icon, detail }: { label: string; count: number; icon: ReactNode; detail: string }) {
  return (
    <Card as="section" className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-encre-douce">{label}</p>
          <p className="mt-2 text-3xl font-bold text-encre">{count}</p>
          <p className="mt-1 text-xs text-encre-douce">{detail}</p>
        </div>
        <span className="rounded-xl bg-accent-doux p-2 text-primaire" aria-hidden="true">{icon}</span>
      </div>
    </Card>
  );
}

export function SaasConsolePage() {
  const { listTenants, listSubscriptions, listPlans } = useSaasTenants();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([listTenants(), listSubscriptions(), listPlans(true)])
      .then(([tenants, subscriptions, plans]) => {
        if (active) setData({ tenants, subscriptions, plans });
      })
      .catch(() => {
        if (active) setError('Le tableau de bord n’a pas pu charger les données de la plateforme.');
      });
    return () => {
      active = false;
    };
  }, [listTenants, listSubscriptions, listPlans]);

  const summary = useMemo(() => {
    if (!data) return null;
    const subscriptionsByTenant = new Map(data.subscriptions.map((item) => [item.tenant_id, item]));
    const counts: Record<SubscriptionState, number> = { TRIAL: 0, ACTIVE: 0, EXPIRED: 0, SUSPENDED: 0 };
    for (const tenant of data.tenants) {
      const subscription = subscriptionsByTenant.get(tenant.id);
      counts[subscriptionState(tenant, subscription)] += 1;
    }

    const now = Date.now();
    const soon = now + 30 * 24 * 60 * 60 * 1000;
    const expiring = data.subscriptions
      .filter((subscription) => {
        if (!subscription.endsAt || subscription.status === 'SUSPENDED' || subscription.status === 'EXPIRED') {
          return false;
        }
        const endsAt = new Date(subscription.endsAt).getTime();
        return endsAt >= now && endsAt <= soon;
      })
      .sort((left, right) => (left.endsAt ?? '').localeCompare(right.endsAt ?? ''));

    const recentTenants = [...data.tenants]
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .slice(0, 5);

    return { counts, expiring, recentTenants, subscriptionsByTenant };
  }, [data]);

  const plansById = useMemo(() => new Map(data?.plans.map((plan) => [plan.id, plan]) ?? []), [data]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6" aria-busy={!data && !error}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primaire">Console SaaS</p>
          <h1 className="mt-1 text-2xl font-bold text-encre">Vue d’ensemble de la plateforme</h1>
          <p className="mt-2 max-w-2xl text-sm text-encre-douce">
            Suivez les espaces clients et leurs abonnements depuis un seul endroit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/saas/plans"
            className="inline-flex min-h-12 items-center gap-2 rounded-bouton border border-bordure-champ bg-carte px-4 text-sm font-semibold text-primaire no-underline hover:bg-accent-doux"
          >
            <CreditCard size={18} aria-hidden="true" /> Offres
          </Link>
          <Link
            to="/saas/settings/trial"
            className="inline-flex min-h-12 items-center gap-2 rounded-bouton bg-primaire px-4 text-sm font-semibold text-sur-primaire no-underline hover:bg-primaire-appuye"
          >
            Configurer l’essai <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link
            to="/saas/tenants"
            className="inline-flex min-h-12 items-center gap-2 rounded-bouton border border-bordure-champ bg-carte px-4 text-sm font-semibold text-primaire no-underline hover:bg-accent-doux"
          >
            Voir les espaces
          </Link>
        </div>
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">{error}</Message>}

      {!data && !error && (
        <section aria-label="Chargement des indicateurs" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} forme="carte" className="h-32" />)}
        </section>
      )}

      {data && summary && (
        <>
          <section aria-label="Statut des abonnements" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="En période d’essai" count={summary.counts.TRIAL} icon={<Clock3 size={20} />} detail="Espaces en découverte" />
            <StatCard label="Actifs" count={summary.counts.ACTIVE} icon={<Building2 size={20} />} detail="Espaces opérationnels" />
            <StatCard label="Expirés" count={summary.counts.EXPIRED} icon={<CreditCard size={20} />} detail="À renouveler ou clôturer" />
            <StatCard label="Suspendus" count={summary.counts.SUSPENDED} icon={<PauseCircle size={20} />} detail="Accès suspendu, données conservées" />
          </section>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
            <Card as="section" className="overflow-hidden" aria-labelledby="recent-tenants-title">
              <div className="flex items-center justify-between gap-3 border-b border-bordure p-4">
                <div>
                  <h2 id="recent-tenants-title" className="font-bold text-encre">Espaces clients récents</h2>
                  <p className="mt-1 text-sm text-encre-douce">Les dernières inscriptions sur la plateforme.</p>
                </div>
                <Users className="shrink-0 text-primaire" size={20} aria-hidden="true" />
              </div>
              {summary.recentTenants.length === 0 ? (
                <div className="p-6">
                  <p className="font-semibold text-encre">Aucun espace client pour le moment</p>
                  <p className="mt-1 text-sm text-encre-douce">Les espaces créés lors des inscriptions apparaîtront ici.</p>
                </div>
              ) : (
                <ul className="divide-y divide-bordure">
                  {summary.recentTenants.map((tenant) => {
                    const subscription = summary.subscriptionsByTenant.get(tenant.id);
                    const state = subscriptionState(tenant, subscription);
                    const plan = subscription ? plansById.get(subscription.planId) : undefined;
                    return (
                      <li key={tenant.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-encre">{tenant.name}</p>
                          <p className="mt-1 text-sm text-encre-douce">
                            {plan?.name ?? tenant.plan} · Créé le {formatDate(tenant.createdAt)}
                          </p>
                        </div>
                        <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${STATE_CLASSES[state]}`}>
                          {STATE_LABELS[state]}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card as="section" className="p-4" aria-labelledby="expiring-title">
              <div className="flex items-center gap-2">
                <Clock3 size={20} className="text-attente" aria-hidden="true" />
                <h2 id="expiring-title" className="font-bold text-encre">Échéances à venir</h2>
              </div>
              <p className="mt-1 text-sm text-encre-douce">Essais ou abonnements qui se terminent dans les 30 prochains jours.</p>
              {summary.expiring.length === 0 ? (
                <p className="mt-5 rounded-xl bg-fond p-4 text-sm text-encre-douce">Aucune échéance proche.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {summary.expiring.slice(0, 5).map((subscription) => {
                    const tenant = data.tenants.find((item) => item.id === subscription.tenant_id);
                    return (
                      <li key={subscription.id} className="flex items-start justify-between gap-3 text-sm">
                        <span className="font-medium text-encre">{tenant?.name ?? 'Espace client'}</span>
                        <time className="shrink-0 text-encre-douce" dateTime={subscription.endsAt ?? undefined}>
                          {subscription.endsAt ? formatDate(subscription.endsAt) : ''}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </main>
  );
}
