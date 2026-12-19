import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { SubscriptionPlan, Tenant, TenantSubscription, TenantSubscriptionEvent, User } from '@core/contracts/domain-types';
import { Button, Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type DetailData = {
  tenant: Tenant;
  subscription: TenantSubscription | null;
  owner: User | undefined;
  plans: SubscriptionPlan[];
};

const STATUS_LABELS: Record<TenantSubscription['status'], string> = {
  TRIAL: 'En essai',
  ACTIVE: 'Actif',
  EXPIRED: 'Expiré',
  SUSPENDED: 'Suspendu',
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(value));
}

function eventLabel(event: TenantSubscriptionEvent, plans: Map<string, SubscriptionPlan>) {
  switch (event.type) {
    case 'TRIAL_STARTED': return 'Début de la période d’essai';
    case 'ACTIVATED': return 'Souscription activée';
    case 'SUSPENDED': return 'Espace suspendu';
    case 'REACTIVATED': return 'Espace réactivé';
    case 'PLAN_CHANGED':
      return `Offre changée : ${plans.get(event.fromPlanId ?? '')?.name ?? 'ancienne offre'} → ${plans.get(event.toPlanId ?? '')?.name ?? 'nouvelle offre'}`;
  }
}

export function SaasTenantDetailPage() {
  const { tenantId = '' } = useParams();
  const { getTenantById, listUsers, listSubscriptions, listPlans, updateTenantStatus, changeSubscriptionPlan } = useSaasTenants();
  const [data, setData] = useState<DetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [nextPlanId, setNextPlanId] = useState('');

  async function loadDetail() {
    const [tenant, users, subscriptions, plans] = await Promise.all([
      getTenantById(tenantId),
      listUsers(tenantId),
      listSubscriptions(),
      listPlans(true),
    ]);
    if (!tenant) throw new Error('Cet espace client est introuvable.');
    const subscription = subscriptions.find((item) => item.tenant_id === tenantId) ?? null;
    const owner = users.find((user) => user.role === 'INSTITUTION_ADMIN');
    setData({ tenant, subscription, owner, plans });
    setNextPlanId(subscription?.planId ?? '');
  }

  useEffect(() => {
    let active = true;
    void loadDetail()
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Le détail de l’espace est indisponible.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId]);

  const planMap = useMemo(() => new Map(data?.plans.map((plan) => [plan.id, plan]) ?? []), [data]);
  const activePlans = data?.plans.filter((plan) => plan.status === 'ACTIVE') ?? [];
  const currentPlan = data?.subscription ? planMap.get(data.subscription.planId) : undefined;
  const status = data?.tenant.status === 'SUSPENDED' ? 'SUSPENDED' : data?.subscription?.status ?? 'ACTIVE';

  const timeline = useMemo(() => {
    if (!data) return [];
    const events = data.subscription?.history ?? [];
    const entries = [
      { id: `tenant-created-${data.tenant.id}`, createdAt: data.tenant.createdAt, label: 'Espace créé par inscription autonome', reason: undefined as string | undefined },
      ...events.map((event) => ({
        id: event.id,
        createdAt: event.createdAt,
        label: eventLabel(event, planMap),
        reason: event.reason,
      })),
    ];
    if (data.subscription?.status === 'TRIAL' && data.subscription.endsAt) {
      entries.push({
        id: `trial-end-${data.subscription.id}`,
        createdAt: data.subscription.endsAt,
        label: 'Fin prévue de la période d’essai',
        reason: undefined,
      });
    }
    return entries.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }, [data, planMap]);

  async function confirmStatusChange() {
    if (!data) return;
    const nextStatus = data.tenant.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (nextStatus === 'SUSPENDED' && !suspensionReason.trim()) {
      setError('Un motif est obligatoire pour suspendre un espace client.');
      return;
    }
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateTenantStatus(data.tenant.id, nextStatus, suspensionReason);
      await loadDetail();
      setNotice(nextStatus === 'SUSPENDED'
        ? 'L’espace est suspendu. Ses données sont conservées.'
        : 'L’espace a été réactivé.');
      setStatusDialogOpen(false);
      setSuspensionReason('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le statut de l’espace n’a pas pu être modifié.');
    } finally {
      setIsSaving(false);
    }
  }

  async function savePlanChange() {
    if (!data?.subscription || !nextPlanId || nextPlanId === data.subscription.planId) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await changeSubscriptionPlan(data.subscription.id, nextPlanId);
      await loadDetail();
      setNotice('L’offre de cet espace a été modifiée.');
      setPlanDialogOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’offre n’a pas pu être modifiée.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to="/saas/tenants" className="text-sm font-semibold text-lien">← Espaces clients</Link>
        {data && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-encre">{data.tenant.name}</h1>
            <span className="rounded-full bg-ardoise-100 px-3 py-1 text-sm font-semibold text-encre-douce">{STATUS_LABELS[status]}</span>
          </div>
        )}
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
      {isLoading && <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement de l’espace…</p></Card>}

      {!isLoading && !data && (
        <Card className="p-5"><p className="font-semibold text-encre">Espace client introuvable.</p></Card>
      )}

      {data && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card as="section" className="space-y-4 p-4 sm:p-5">
              <div>
                <h2 className="font-bold text-encre">Informations de l’espace</h2>
                <p className="mt-1 text-sm text-encre-douce">{data.tenant.slug} · Créé le {formatDate(data.tenant.createdAt)}</p>
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-encre-douce">Propriétaire</dt><dd className="mt-1 font-semibold text-encre">{data.owner?.fullName ?? 'Non renseigné'}</dd></div>
                <div><dt className="text-encre-douce">Téléphone</dt><dd className="mt-1 font-semibold text-encre">{data.owner?.phone ?? 'Non renseigné'}</dd></div>
                <div><dt className="text-encre-douce">Type d’organisation</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.type}</dd></div>
                <div><dt className="text-encre-douce">Localité</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.region ?? 'Non renseignée'}</dd></div>
                <div><dt className="text-encre-douce">Statut du compte</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.status === 'ACTIVE' ? 'Ouvert' : 'Suspendu'}</dd></div>
              </dl>
            </Card>

            <Card as="section" className="space-y-4 p-4 sm:p-5">
              <div>
                <h2 className="font-bold text-encre">Abonnement</h2>
                <p className="mt-1 text-sm text-encre-douce">Offre et limites appliquées à cet espace.</p>
              </div>
              <p className="text-lg font-bold text-primaire">{currentPlan?.name ?? data.tenant.plan}</p>
              <p className="text-sm text-encre-douce">
                {data.tenant.maxSpacesQuota} locaux maximum · {data.tenant.maxAgentsQuota} membres maximum
              </p>
              {data.subscription && (
                <p className="text-sm text-encre-douce">
                  {data.subscription.status === 'TRIAL' ? 'Essai commencé' : 'Souscription commencée'} le {formatDate(data.subscription.startsAt)}
                  {data.subscription.endsAt ? ` · Fin prévue le ${formatDate(data.subscription.endsAt)}` : ''}
                </p>
              )}
              {data.subscription && (
                <div className="flex flex-col gap-3 border-t border-bordure pt-4 sm:flex-row sm:items-end">
                  <SelectField
                    libelle="Changer l’offre"
                    value={nextPlanId}
                    onChange={(event) => setNextPlanId(event.target.value)}
                    options={activePlans.map((plan) => ({ valeur: plan.id, libelle: plan.name }))}
                  />
                  <Button taille="compact" variante="secondaire" disabled={isSaving || nextPlanId === data.subscription.planId} onClick={() => setPlanDialogOpen(true)}>
                    Appliquer
                  </Button>
                </div>
              )}
            </Card>
          </div>

          <Card as="section" className="p-4 sm:p-5" aria-labelledby="tenant-history-title">
            <h2 id="tenant-history-title" className="font-bold text-encre">Historique</h2>
            {timeline.length === 0 ? (
              <p className="mt-3 text-sm text-encre-douce">Aucun événement enregistré.</p>
            ) : (
              <ol className="mt-4 space-y-4 border-l-2 border-bordure pl-4">
                {timeline.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute -left-[1.34rem] top-1 size-2.5 rounded-full bg-primaire" aria-hidden="true" />
                    <p className="font-semibold text-encre">{entry.label}</p>
                    <time className="mt-1 block text-xs text-encre-douce" dateTime={entry.createdAt}>{formatDate(entry.createdAt)}</time>
                    {entry.reason && <p className="mt-1 text-sm text-encre-douce">Motif : {entry.reason}</p>}
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variante={data.tenant.status === 'SUSPENDED' ? 'primaire' : 'danger'}
              onClick={() => setStatusDialogOpen(true)}
            >
              {data.tenant.status === 'SUSPENDED' ? 'Réactiver l’espace' : 'Suspendre l’espace'}
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={planDialogOpen}
        titre="Changer l’offre de cet espace ?"
        message={`L’espace passera de ${currentPlan?.name ?? 'son offre actuelle'} à ${planMap.get(nextPlanId)?.name ?? 'l’offre sélectionnée'}. Les quotas seront mis à jour.`}
        confirmation="Confirmer le changement"
        chargement={isSaving}
        onClose={() => setPlanDialogOpen(false)}
        onConfirm={() => void savePlanChange()}
      />
      <ConfirmDialog
        open={statusDialogOpen}
        titre={data?.tenant.status === 'SUSPENDED' ? 'Réactiver cet espace ?' : 'Suspendre cet espace ?'}
        message={data?.tenant.status === 'SUSPENDED'
          ? 'Le propriétaire retrouvera l’accès à son espace avec ses données.'
          : 'Le propriétaire ne pourra plus accéder à son espace. Ses données ne seront pas supprimées.'}
        confirmation={data?.tenant.status === 'SUSPENDED' ? 'Réactiver' : 'Suspendre'}
        danger={data?.tenant.status !== 'SUSPENDED'}
        chargement={isSaving}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={confirmStatusChange}
      >
        {data?.tenant.status !== 'SUSPENDED' && (
          <Field
            libelle="Motif de suspension (obligatoire)"
            value={suspensionReason}
            onChange={(event) => setSuspensionReason(event.target.value)}
            maxLength={200}
            required
          />
        )}
      </ConfirmDialog>
    </main>
  );
}
