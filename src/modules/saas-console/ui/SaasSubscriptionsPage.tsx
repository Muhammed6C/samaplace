import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Pencil, Play } from 'lucide-react';
import type { SubscriptionPlan, Tenant, TenantSubscription } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import { Pagination } from '@shared/ui-primitives/Pagination';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';
import { TooltipIconButton } from '@shared/ui-primitives/TooltipIconButton';

type StatusFilter = 'ALL' | TenantSubscription['status'];
type PeriodFilter = 'ALL' | SubscriptionPlan['billingPeriod'];
type SortMode = 'created_desc' | 'ends_asc' | 'amount_desc' | 'client_asc';
const PAGE_SIZE = 10;

const STATUS_LABELS: Record<TenantSubscription['status'], string> = {
  ACTIVE: 'Actif',
  TRIAL: 'En essai',
  EXPIRED: 'Expiré',
  SUSPENDED: 'Suspendu',
};

const STATUS_CLASSES: Record<TenantSubscription['status'], string> = {
  ACTIVE: 'bg-succes-doux text-succes-texte',
  TRIAL: 'bg-attente-doux text-attente',
  EXPIRED: 'bg-alerte-doux text-alerte',
  SUSPENDED: 'bg-ardoise-100 text-encre-douce',
};

function formatDate(value: string | null) {
  if (!value) return 'Continu';
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(value));
}

export function SaasSubscriptionsPage() {
  const [searchParams] = useSearchParams();
  const {
    listSubscriptions, listPlans, listTenants,
    updateSubscriptionStatus, changeSubscriptionPlan,
  } = useSaasTenants();

  const [subscriptions, setSubscriptions] = useState<TenantSubscription[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [query, setQuery] = useState('');
  const reqStatus = searchParams.get('status') as StatusFilter | null;
  const [status, setStatus] = useState<StatusFilter>(
    reqStatus && ['ACTIVE', 'TRIAL', 'EXPIRED', 'SUSPENDED'].includes(reqStatus) ? reqStatus : 'ALL'
  );
  const [planId, setPlanId] = useState(searchParams.get('planId') || 'ALL');
  const [period, setPeriod] = useState<PeriodFilter>('ALL');
  const [sortBy, setSortBy] = useState<SortMode>('created_desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [statusTarget, setStatusTarget] = useState<TenantSubscription | null>(null);
  const [reason, setReason] = useState('');
  const [planTarget, setPlanTarget] = useState<TenantSubscription | null>(null);
  const [nextPlanId, setNextPlanId] = useState('');

  async function refresh() {
    const [nextSubs, nextPlans, nextTenants] = await Promise.all([
      listSubscriptions(),
      listPlans(true),
      listTenants(),
    ]);
    setSubscriptions(nextSubs);
    setPlans(nextPlans);
    setTenants(nextTenants);
  }

  useEffect(() => {
    let active = true;
    void Promise.all([listSubscriptions(), listPlans(true), listTenants()])
      .then(([nextSubs, nextPlans, nextTenants]) => {
        if (!active) return;
        setSubscriptions(nextSubs);
        setPlans(nextPlans);
        setTenants(nextTenants);
      })
      .catch(() => {
        if (active) setError('Les abonnements n’ont pas pu être chargés.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [listSubscriptions, listPlans, listTenants]);

  const planById = useMemo(() => new Map(plans.map((p) => [p.id, p])), [plans]);
  const tenantById = useMemo(() => new Map(tenants.map((t) => [t.id, t])), [tenants]);
  const activePlans = useMemo(() => plans.filter((p) => p.status === 'ACTIVE'), [plans]);

  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('fr');
    return subscriptions
      .map((subscription) => ({
        subscription,
        plan: planById.get(subscription.planId),
        tenant: tenantById.get(subscription.tenant_id),
      }))
      .filter(({ subscription, plan, tenant }) => {
        if (status !== 'ALL' && subscription.status !== status) return false;
        if (planId !== 'ALL' && subscription.planId !== planId) return false;
        if (period !== 'ALL' && plan?.billingPeriod !== period) return false;
        if (!term) return true;
        return [tenant?.name, tenant?.slug, plan?.name, subscription.id]
          .some((val) => val?.toLocaleLowerCase('fr').includes(term));
      })
      .sort((a, b) => {
        if (sortBy === 'ends_asc') {
          if (!a.subscription.endsAt && !b.subscription.endsAt) return 0;
          if (!a.subscription.endsAt) return 1;
          if (!b.subscription.endsAt) return -1;
          return a.subscription.endsAt.localeCompare(b.subscription.endsAt);
        }
        if (sortBy === 'amount_desc') {
          return (b.plan?.priceFcfa ?? 0) - (a.plan?.priceFcfa ?? 0);
        }
        if (sortBy === 'client_asc') {
          return (a.tenant?.name ?? '').localeCompare(b.tenant?.name ?? '', 'fr');
        }
        return b.subscription.createdAt.localeCompare(a.subscription.createdAt);
      });
  }, [subscriptions, planById, tenantById, query, status, planId, period, sortBy]);

  useEffect(() => { setPage(1); }, [query, status, planId, period, sortBy]);
  const visibleRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function confirmStatusChange() {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === 'SUSPENDED' ? (statusTarget.previousStatus ?? 'ACTIVE') : 'SUSPENDED';
    if (nextStatus === 'SUSPENDED' && !reason.trim()) {
      setError('Un motif est obligatoire pour suspendre un abonnement.');
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateSubscriptionStatus(statusTarget.id, nextStatus, reason);
      await refresh();
      setNotice(nextStatus === 'SUSPENDED' ? 'L’abonnement a été suspendu sans suppression de données.' : 'L’abonnement a été réactivé.');
      setStatusTarget(null);
      setReason('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'La mise à jour de l’abonnement a échoué.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmPlanChange() {
    if (!planTarget || !nextPlanId || nextPlanId === planTarget.planId) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await changeSubscriptionPlan(planTarget.id, nextPlanId);
      await refresh();
      setNotice('L’offre associée à l’abonnement a été mise à jour.');
      setPlanTarget(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Le changement d’offre a échoué.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/saas" className="text-sm font-semibold text-lien">← Tableau de bord</Link>
          <h1 className="mt-2 text-2xl font-bold text-encre">Abonnements</h1>
          <p className="mt-1 text-sm text-encre-douce">
            Suivi global des souscriptions, montants, cycles, échéances et ajustements d’offre.
          </p>
        </div>
        <Link to="/saas/plans" className="inline-flex min-h-11 items-center rounded-xl border border-bordure bg-carte px-4 text-sm font-semibold text-encre no-underline transition hover:bg-fond">
          Catalogue d’offres
        </Link>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      <Card as="section" className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field
          libelle="Rechercher"
          type="search"
          placeholder="Client, offre, ID…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SelectField
          libelle="Statut"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les statuts' },
            { valeur: 'ACTIVE', libelle: 'Actif' },
            { valeur: 'TRIAL', libelle: 'En essai' },
            { valeur: 'EXPIRED', libelle: 'Expiré' },
            { valeur: 'SUSPENDED', libelle: 'Suspendu' },
          ]}
        />
        <SelectField
          libelle="Offre"
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
          options={[
            { valeur: 'ALL', libelle: 'Toutes les offres' },
            ...plans.map((p) => ({ valeur: p.id, libelle: p.name })),
          ]}
        />
        <SelectField
          libelle="Cycle"
          value={period}
          onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les cycles' },
            { valeur: 'MONTHLY', libelle: 'Mensuel' },
            { valeur: 'YEARLY', libelle: 'Annuel' },
          ]}
        />
        <SelectField
          libelle="Trier par"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortMode)}
          options={[
            { valeur: 'created_desc', libelle: 'Plus récents' },
            { valeur: 'ends_asc', libelle: 'Prochaine échéance' },
            { valeur: 'amount_desc', libelle: 'Montant décroissant' },
            { valeur: 'client_asc', libelle: 'Client (A → Z)' },
          ]}
        />
      </Card>

      <Card as="section" className="overflow-hidden" aria-label="Liste des abonnements">
        {loading ? (
          <p className="p-5 text-sm text-encre-douce" aria-busy="true">Chargement des abonnements…</p>
        ) : rows.length === 0 ? (
          <p className="p-6 text-sm text-encre-douce">Aucun abonnement ne correspond à ces critères.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead className="bg-[#e8f5ff] text-xs uppercase tracking-wide text-[#536579]">
                <tr>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-4 py-3">Offre</th>
                  <th className="px-4 py-3">Montant / cycle</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Prochaine échéance</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bordure">
                {visibleRows.map(({ subscription, plan, tenant }) => (
                  <tr key={subscription.id} className="align-middle transition-colors hover:bg-fond/60">
                    <td className="px-5 py-4">
                      {tenant ? (
                        <Link to={`/saas/tenants/${tenant.id}`} className="font-semibold text-encre no-underline hover:text-primaire">
                          {tenant.name}
                        </Link>
                      ) : (
                        <span className="text-encre-douce">{subscription.tenant_id}</span>
                      )}
                      <p className="text-xs text-encre-douce">{subscription.id}</p>
                    </td>
                    <td className="px-4 py-4 font-medium text-encre">{plan?.name ?? subscription.planId}</td>
                    <td className="px-4 py-4">
                      {plan ? <><span className="block font-semibold text-encre">{formatFcfa(plan.priceFcfa)}</span><span className="mt-0.5 block text-xs text-encre-douce">/{plan.billingPeriod === 'YEARLY' ? 'an' : 'mois'}</span></> : <span className="text-encre-douce">—</span>}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLASSES[subscription.status]}`}>
                        {STATUS_LABELS[subscription.status]}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-encre-douce">{formatDate(subscription.endsAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <TooltipIconButton
                          label="Changer l’offre"
                          onClick={() => {
                            setPlanTarget(subscription);
                            setNextPlanId(subscription.planId);
                            setError(null);
                          }}
                          icon={<Pencil size={16} aria-hidden="true" />}
                          className="text-primaire hover:bg-accent-doux"
                        />
                        <TooltipIconButton
                          label={subscription.status === 'SUSPENDED' ? 'Réactiver l’abonnement' : 'Suspendre l’abonnement'}
                          onClick={() => {
                            setStatusTarget(subscription);
                            setReason('');
                            setError(null);
                          }}
                          icon={subscription.status === 'SUSPENDED' ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                          className={subscription.status === 'SUSPENDED' ? 'text-succes-texte hover:bg-succes-doux' : 'text-alerte hover:bg-alerte-doux'}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && rows.length > PAGE_SIZE && <Pagination page={page} totalItems={rows.length} pageSize={PAGE_SIZE} onPageChange={setPage} />}
      </Card>

      <ConfirmDialog
        open={planTarget !== null}
        titre="Ajuster l’offre de cet abonnement ?"
        message={`Client : ${planTarget ? (tenantById.get(planTarget.tenant_id)?.name ?? planTarget.tenant_id) : ''}. Les quotas de l’espace client seront mis à jour immédiatement.`}
        confirmation="Confirmer le changement"
        chargement={saving}
        onClose={() => setPlanTarget(null)}
        onConfirm={() => void confirmPlanChange()}
      >
        {planTarget && (
          <SelectField
            libelle="Nouvelle offre"
            value={nextPlanId}
            onChange={(e) => setNextPlanId(e.target.value)}
            options={activePlans.map((p) => ({
              valeur: p.id,
              libelle: `${p.name} · ${formatFcfa(p.priceFcfa)} / ${p.billingPeriod === 'YEARLY' ? 'an' : 'mois'}`,
            }))}
          />
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={statusTarget !== null}
        titre={statusTarget?.status === 'SUSPENDED' ? 'Réactiver cet abonnement ?' : 'Suspendre cet abonnement ?'}
        message={statusTarget?.status === 'SUSPENDED'
          ? 'L’abonnement retrouvera son état précédent sans perte de données.'
          : 'L’abonnement passera à l’état suspendu. Aucune donnée client ne sera supprimée.'}
        confirmation={statusTarget?.status === 'SUSPENDED' ? 'Réactiver' : 'Suspendre'}
        danger={statusTarget?.status !== 'SUSPENDED'}
        chargement={saving}
        onClose={() => setStatusTarget(null)}
        onConfirm={() => void confirmStatusChange()}
      >
        {statusTarget?.status !== 'SUSPENDED' && (
          <Field
            libelle="Motif de suspension (obligatoire)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={200}
            required
          />
        )}
      </ConfirmDialog>
    </main>
  );
}
