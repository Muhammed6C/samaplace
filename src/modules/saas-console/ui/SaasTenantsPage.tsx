import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type {
  PlatformPaymentStatus,
  PlatformPaymentTransaction,
  SubscriptionPlan,
  Tenant,
  TenantSubscription,
  User,
} from '@core/contracts/domain-types';
import { Card, Field, Message, SelectField } from '@shared/design-system';
import { Pagination } from '@shared/ui-primitives/Pagination';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type TenantListData = {
  tenants: Tenant[];
  subscriptions: TenantSubscription[];
  plans: SubscriptionPlan[];
  users: User[];
  payments: PlatformPaymentTransaction[];
};

type StateFilter = 'ALL' | TenantSubscription['status'];
type PaymentFilter = 'ALL' | 'NONE' | PlatformPaymentStatus;
const PAGE_SIZE = 10;

const STATUS_LABELS: Record<TenantSubscription['status'], string> = {
  TRIAL: 'En essai',
  ACTIVE: 'Actif',
  EXPIRED: 'Expiré',
  SUSPENDED: 'Suspendu',
};

const STATUS_CLASSES: Record<TenantSubscription['status'], string> = {
  TRIAL: 'bg-attente-doux text-attente',
  ACTIVE: 'bg-succes-doux text-succes-texte',
  EXPIRED: 'bg-alerte-doux text-alerte',
  SUSPENDED: 'bg-ardoise-100 text-encre-douce',
};

const PAYMENT_STATUS_LABELS: Record<PlatformPaymentStatus, string> = {
  SUCCEEDED: 'Paiement réussi',
  PENDING: 'Paiement en attente',
  FAILED: 'Paiement échoué',
  REFUNDED: 'Remboursé',
  DISPUTED: 'Contesté',
};

function tenantStatus(tenant: Tenant, subscription?: TenantSubscription): TenantSubscription['status'] {
  if (tenant.status === 'SUSPENDED' || subscription?.status === 'SUSPENDED') return 'SUSPENDED';
  return subscription?.status ?? 'ACTIVE';
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(value));
}

export function SaasTenantsPage() {
  const [searchParams] = useSearchParams();
  const { listTenants, listSubscriptions, listPlans, listUsers, listPlatformPayments } = useSaasTenants();
  const [data, setData] = useState<TenantListData | null>(null);
  const [query, setQuery] = useState('');
  const requestedStatus = searchParams.get('status');
  const [status, setStatus] = useState<StateFilter>(
    ['TRIAL', 'ACTIVE', 'EXPIRED', 'SUSPENDED'].includes(requestedStatus ?? '') ? (requestedStatus as StateFilter) : 'ALL'
  );
  const [planId, setPlanId] = useState(searchParams.get('planId') || 'ALL');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('ALL');
  const [page, setPage] = useState(1);
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([listTenants(), listSubscriptions(), listPlans(true), listUsers(null), listPlatformPayments()])
      .then(([tenants, subscriptions, plans, users, payments]) => {
        if (active) setData({ tenants, subscriptions, plans, users, payments });
      })
      .catch(() => {
        if (active) setError('Les espaces clients n’ont pas pu être chargés.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listTenants, listSubscriptions, listPlans, listUsers, listPlatformPayments]);

  const rows = useMemo(() => {
    if (!data) return [];
    const search = query.trim().toLocaleLowerCase('fr');
    const subscriptionsByTenant = new Map(data.subscriptions.map((item) => [item.tenant_id, item]));
    const ownersByTenant = new Map(
      data.users
        .filter((user) => user.role === 'INSTITUTION_ADMIN' && user.tenantId)
        .map((user) => [user.tenantId!, user])
    );
    const paymentsByTenant = new Map<string, PlatformPaymentTransaction[]>();
    for (const payment of data.payments) {
      const list = paymentsByTenant.get(payment.tenantId) ?? [];
      list.push(payment);
      paymentsByTenant.set(payment.tenantId, list);
    }

    const fromIso = createdFrom ? new Date(`${createdFrom}T00:00:00`).toISOString() : '';
    const toIso = createdTo ? new Date(`${createdTo}T23:59:59.999`).toISOString() : '';

    return data.tenants
      .map((tenant) => {
        const tenantPayments = paymentsByTenant.get(tenant.id) ?? [];
        const latestPayment = tenantPayments[0];
        return {
          tenant,
          subscription: subscriptionsByTenant.get(tenant.id),
          owner: ownersByTenant.get(tenant.id),
          tenantPayments,
          latestPayment,
        };
      })
      .filter(({ tenant, subscription, owner, tenantPayments }) => {
        const currentStatus = tenantStatus(tenant, subscription);
        if (status !== 'ALL' && currentStatus !== status) return false;
        if (planId !== 'ALL' && subscription?.planId !== planId) return false;
        if (fromIso && tenant.createdAt < fromIso) return false;
        if (toIso && tenant.createdAt > toIso) return false;
        if (paymentFilter === 'NONE' && tenantPayments.length > 0) return false;
        if (paymentFilter !== 'ALL' && paymentFilter !== 'NONE' && !tenantPayments.some((p) => p.status === paymentFilter)) {
          return false;
        }
        if (!search) return true;
        return [tenant.id, tenant.name, tenant.slug, tenant.region, owner?.fullName, owner?.phone].some((value) =>
          value?.toLocaleLowerCase('fr').includes(search)
        );
      })
      .sort((left, right) => right.tenant.createdAt.localeCompare(left.tenant.createdAt));
  }, [data, planId, query, status, createdFrom, createdTo, paymentFilter]);

  useEffect(() => { setPage(1); }, [query, status, planId, paymentFilter, createdFrom, createdTo]);
  const visibleRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to="/saas" className="text-sm font-semibold text-lien">← Tableau de bord</Link>
        <h1 className="mt-2 text-2xl font-bold text-encre">Espaces clients</h1>
        <p className="mt-1 text-sm text-encre-douce">
          Recherchez les comptes clients, filtrez par offre, période d’inscription et état de paiement.
        </p>
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">{error}</Message>}

      <Card as="section" className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          libelle="Rechercher par nom, ID ou propriétaire"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nom, identifiant, téléphone…"
        />
        <SelectField
          libelle="Statut"
          value={status}
          onChange={(event) => setStatus(event.target.value as StateFilter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les statuts' },
            { valeur: 'TRIAL', libelle: 'En essai' },
            { valeur: 'ACTIVE', libelle: 'Actif' },
            { valeur: 'EXPIRED', libelle: 'Expiré' },
            { valeur: 'SUSPENDED', libelle: 'Suspendu' },
          ]}
        />
        <SelectField
          libelle="Offre"
          value={planId}
          onChange={(event) => setPlanId(event.target.value)}
          options={[
            { valeur: 'ALL', libelle: 'Toutes les offres' },
            ...(data?.plans.map((plan) => ({ valeur: plan.id, libelle: plan.name })) ?? []),
          ]}
        />
        <SelectField
          libelle="État de paiement"
          value={paymentFilter}
          onChange={(event) => setPaymentFilter(event.target.value as PaymentFilter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les états' },
            { valeur: 'SUCCEEDED', libelle: 'Paiement réussi' },
            { valeur: 'PENDING', libelle: 'En attente' },
            { valeur: 'FAILED', libelle: 'Échoué' },
            { valeur: 'REFUNDED', libelle: 'Remboursé' },
            { valeur: 'DISPUTED', libelle: 'Contesté' },
            { valeur: 'NONE', libelle: 'Aucun paiement' },
          ]}
        />
        <label className="grid gap-1.5 text-xs font-semibold text-encre-douce">
          Inscrit du
          <input
            className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre"
            type="date"
            value={createdFrom}
            onChange={(event) => setCreatedFrom(event.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-xs font-semibold text-encre-douce">
          Au
          <input
            className="min-h-11 rounded-xl border border-bordure-champ bg-carte px-3 text-sm text-encre"
            type="date"
            value={createdTo}
            min={createdFrom || undefined}
            onChange={(event) => setCreatedTo(event.target.value)}
          />
        </label>
      </Card>

      {isLoading ? (
        <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement des espaces clients…</p></Card>
      ) : error && !data ? null : rows.length === 0 ? (
        <Card className="p-6">
          <p className="font-semibold text-encre">{data?.tenants.length ? 'Aucun résultat' : 'Aucun espace client'}</p>
          <p className="mt-1 text-sm text-encre-douce">
            {data?.tenants.length ? 'Modifiez vos filtres ou votre recherche.' : 'Les espaces apparaîtront après l’inscription d’un propriétaire.'}
          </p>
        </Card>
      ) : (
        <section aria-label={`${rows.length} espace(s) client(s)`} className="space-y-3">
          {visibleRows.map(({ tenant, subscription, owner, latestPayment }) => {
            const currentStatus = tenantStatus(tenant, subscription);
            const plan = data?.plans.find((item) => item.id === subscription?.planId);
            return (
              <Card as="article" key={tenant.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-encre">{tenant.name}</h2>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASSES[currentStatus]}`}>
                      {STATUS_LABELS[currentStatus]}
                    </span>
                    {latestPayment && (
                      <span className="rounded-full bg-fond px-2.5 py-1 text-xs font-medium text-encre-douce">
                        {PAYMENT_STATUS_LABELS[latestPayment.status]}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-encre-douce">
                    {[tenant.region, owner ? `${owner.fullName} · ${owner.phone}` : 'Propriétaire non renseigné'].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-1 text-xs text-encre-douce">
                    {plan?.name ?? tenant.plan} · Créé le {formatDate(tenant.createdAt)}
                    {subscription?.endsAt ? ` · Échéance ${formatDate(subscription.endsAt)}` : ''}
                  </p>
                </div>
                <Link
                  to={`/saas/tenants/${tenant.id}`}
                  aria-label={`Ouvrir ${tenant.name}`}
                  title="Ouvrir la fiche client"
                  className="grid size-11 shrink-0 place-items-center rounded-xl border border-bordure-champ text-primaire no-underline transition hover:bg-accent-doux"
                >
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </Card>
            );
          })}
        </section>
      )}

      {!isLoading && rows.length > PAGE_SIZE && <Pagination page={page} totalItems={rows.length} pageSize={PAGE_SIZE} onPageChange={setPage} />}

      {!isLoading && data && rows.length > 0 && (
        <p className="text-sm text-encre-douce" aria-live="polite">{rows.length} espace(s) affiché(s)</p>
      )}
      <div className="flex justify-end">
        <Link to="/saas" className="inline-flex min-h-12 items-center text-sm font-semibold text-lien no-underline">Retour au tableau de bord</Link>
      </div>
    </main>
  );
}
