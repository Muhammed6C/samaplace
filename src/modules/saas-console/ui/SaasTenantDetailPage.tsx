import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type {
  ModuleCode,
  PlatformPaymentStatus,
  PlatformPaymentTransaction,
  SubscriptionPlan,
  Tenant,
  TenantSubscription,
  TenantSubscriptionEvent,
  User,
} from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Button, Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type DetailData = {
  tenant: Tenant;
  subscription: TenantSubscription | null;
  owner: User | undefined;
  plans: SubscriptionPlan[];
  payments: PlatformPaymentTransaction[];
};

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
  PENDING: 'En attente',
  SUCCEEDED: 'Réussi',
  FAILED: 'Échoué',
  REFUNDED: 'Remboursé',
  DISPUTED: 'Contesté',
};

const TENANT_MODULES: { code: ModuleCode; label: string }[] = [
  { code: 'institution-setup', label: 'Configuration & locaux' },
  { code: 'occupants-leases', label: 'Occupants & baux' },
  { code: 'payments-receipts', label: 'Paiements & reçus' },
  { code: 'field-agent', label: 'Tournées terrain' },
  { code: 'arrears-incidents', label: 'Impayés & incidents' },
  { code: 'analytics-reconciliation', label: 'Analytique & rapprochement' },
  { code: 'public-listings', label: 'Annonces publiques' },
];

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
  const navigate = useNavigate();
  const { session, startSupport } = useAuthStore();
  const {
    getTenantById, listUsers, listSubscriptions, listPlans,
    listPlatformPayments, updateTenantStatus, changeSubscriptionPlan, updateModules,
  } = useSaasTenants();

  const [data, setData] = useState<DetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [modulesDialogOpen, setModulesDialogOpen] = useState(false);
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [supportReason, setSupportReason] = useState('');
  const [nextPlanId, setNextPlanId] = useState('');
  const [selectedModules, setSelectedModules] = useState<ModuleCode[]>([]);

  async function loadDetail() {
    const [tenant, users, subscriptions, plans, payments] = await Promise.all([
      getTenantById(tenantId),
      listUsers(tenantId),
      listSubscriptions(),
      listPlans(true),
      listPlatformPayments({ tenantId }),
    ]);
    if (!tenant) throw new Error('Cet espace client est introuvable.');
    const subscription = subscriptions.find((item) => item.tenant_id === tenantId) ?? null;
    const owner = users.find((user) => user.role === 'INSTITUTION_ADMIN');
    setData({ tenant, subscription, owner, plans, payments });
    setNextPlanId(subscription?.planId ?? '');
    setSelectedModules(tenant.enabledModules);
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
  const nextPlan = planMap.get(nextPlanId);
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
      setNotice('L’offre de cet espace a été modifiée avec prise d’effet immédiate.');
      setPlanDialogOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’offre n’a pas pu être modifiée.');
    } finally {
      setIsSaving(false);
    }
  }

  async function saveModules() {
    if (!data) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateModules(data.tenant.id, selectedModules);
      await loadDetail();
      setNotice('Les modules activés pour cet espace ont été mis à jour.');
      setModulesDialogOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Les modules n’ont pas pu être mis à jour.');
    } finally {
      setIsSaving(false);
    }
  }

  async function openSupportSession() {
    if (!data || !session?.user.id) return;
    if (!supportReason.trim()) {
      setError('Indiquez le motif d’assistance pour ouvrir la session support.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await startSupport(session.user.id, data.tenant.id, supportReason.trim());
      setSupportDialogOpen(false);
      navigate(`/app/${data.tenant.slug}/dashboard`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'La session support n’a pas pu être ouverte.');
    } finally {
      setIsSaving(false);
    }
  }

  function toggleModule(code: ModuleCode) {
    setSelectedModules((current) =>
      current.includes(code) ? current.filter((item) => item !== code) : [...current, code]
    );
  }

  const modulesChanged = data
    ? [...data.tenant.enabledModules].sort().join(',') !== [...selectedModules].sort().join(',')
    : false;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-6">
      <header className="rounded-2xl border border-bordure bg-carte p-5 shadow-sm sm:p-6">
        <Link to="/saas/tenants" className="text-sm font-semibold text-lien">← Espaces clients</Link>
        {data && (
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-encre-douce">Fiche client</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h1 className="min-w-0 break-words text-2xl font-bold tracking-tight text-encre sm:text-3xl">{data.tenant.name}</h1>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLASSES[status]}`}>{STATUS_LABELS[status]}</span>
              </div>
              <p className="mt-1 text-sm text-encre-douce">{data.tenant.slug}</p>
            </div>
            <Button taille="compact" variante="secondaire" onClick={() => { setSupportReason(''); setSupportDialogOpen(true); }}>
              Assistance lecture seule
            </Button>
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
            <Card as="section" className="space-y-4 p-4 sm:p-5" aria-labelledby="tenant-info-title">
              <div className="border-b border-bordure pb-3">
                <h2 id="tenant-info-title" className="text-lg font-bold text-encre">Informations du client</h2>
                <p className="mt-1 text-xs text-encre-douce">Créé le {formatDate(data.tenant.createdAt)}</p>
              </div>
              <dl className="grid gap-x-5 gap-y-4 text-sm sm:grid-cols-2">
                <div><dt className="text-xs font-medium text-encre-douce">Propriétaire</dt><dd className="mt-1 font-semibold text-encre">{data.owner?.fullName ?? 'Non renseigné'}</dd></div>
                <div><dt className="text-xs font-medium text-encre-douce">Téléphone</dt><dd className="mt-1 font-semibold text-encre">{data.owner?.phone ?? 'Non renseigné'}</dd></div>
                <div><dt className="text-xs font-medium text-encre-douce">Type d’organisation</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.type}</dd></div>
                <div><dt className="text-xs font-medium text-encre-douce">Localité</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.region ?? 'Non renseignée'}</dd></div>
                <div><dt className="text-xs font-medium text-encre-douce">Statut du compte</dt><dd className="mt-1 font-semibold text-encre">{data.tenant.status === 'ACTIVE' ? 'Ouvert' : 'Suspendu'}</dd></div>
              </dl>
            </Card>

            <Card as="section" className="space-y-4 p-4 sm:p-5" aria-labelledby="tenant-subscription-title">
              <div className="border-b border-bordure pb-3">
                <h2 id="tenant-subscription-title" className="text-lg font-bold text-encre">Abonnement</h2>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <p className="text-xl font-bold text-primaire">{currentPlan?.name ?? data.tenant.plan}</p>
                {currentPlan && <p className="text-sm font-semibold text-encre">{formatFcfa(data.subscription?.priceAfterDiscountFcfa ?? currentPlan.priceFcfa)} <span className="font-normal text-encre-douce">/ {currentPlan.billingPeriod === 'YEARLY' ? 'an' : 'mois'}</span></p>}
              </div>
              {data.subscription?.priceAfterDiscountFcfa !== undefined && data.subscription.priceBeforeDiscountFcfa !== undefined && data.subscription.priceAfterDiscountFcfa < data.subscription.priceBeforeDiscountFcfa && (
                <p className="text-sm text-succes-texte">
                  {data.subscription.promoCodeId ? 'Code promo appliqué' : 'Promotion appliquée'} · tarif réduit de {formatFcfa(data.subscription.priceBeforeDiscountFcfa)} à {formatFcfa(data.subscription.priceAfterDiscountFcfa)}
                </p>
              )}
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-fond p-3 text-sm">
                <div><dt className="text-xs text-encre-douce">Locaux maximum</dt><dd className="mt-0.5 font-semibold text-encre">{data.tenant.maxSpacesQuota}</dd></div>
                <div><dt className="text-xs text-encre-douce">Membres maximum</dt><dd className="mt-0.5 font-semibold text-encre">{data.tenant.maxAgentsQuota}</dd></div>
              </dl>
              {data.subscription && <p className="text-xs text-encre-douce">{data.subscription.status === 'TRIAL' ? 'Essai commencé' : 'Souscription commencée'} le {formatDate(data.subscription.startsAt)}{data.subscription.endsAt ? ` · Fin prévue le ${formatDate(data.subscription.endsAt)}` : ''}</p>}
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

          <Card as="section" className="space-y-4 p-4 sm:p-5" aria-labelledby="tenant-modules-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="tenant-modules-title" className="text-lg font-bold text-encre">Modules activés</h2>
                <p className="mt-1 text-xs text-encre-douce">Fonctionnalités autorisées pour cet espace client.</p>
              </div>
              <Button taille="compact" variante="secondaire" disabled={isSaving || !modulesChanged} onClick={() => setModulesDialogOpen(true)}>
                Enregistrer les modules
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {TENANT_MODULES.map((mod) => (
                <label key={mod.code} className="flex min-h-11 items-center gap-3 rounded-xl border border-bordure px-3 text-sm text-encre">
                  <input
                    type="checkbox"
                    checked={selectedModules.includes(mod.code)}
                    onChange={() => toggleModule(mod.code)}
                  />
                  <span>{mod.label}</span>
                </label>
              ))}
            </div>
          </Card>

          <Card as="section" className="space-y-3 p-4 sm:p-5" aria-labelledby="tenant-payments-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="tenant-payments-title" className="text-lg font-bold text-encre">Paiements associés</h2>
                <p className="mt-1 text-xs text-encre-douce">Transactions d’abonnement</p>
              </div>
              <Link to={`/saas/payments?tenantId=${data.tenant.id}`} className="text-sm font-semibold text-lien">
                Voir dans Paiements →
              </Link>
            </div>
            {data.payments.length === 0 ? (
              <p className="text-sm text-encre-douce">Aucune transaction de démonstration pour ce client.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead className="bg-[#e8f5ff] text-xs uppercase tracking-wide text-[#536579]">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Moyen</th>
                      <th className="px-3 py-2">Montant</th>
                      <th className="px-3 py-2">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bordure">
                    {data.payments.slice(0, 6).map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-3 py-2.5 text-encre-douce">{formatDate(payment.occurredAt)}</td>
                        <td className="px-3 py-2.5 text-encre-douce">{payment.provider}</td>
                        <td className="px-3 py-2.5 font-semibold text-encre">{formatFcfa(payment.amountFcfa)}</td>
                        <td className="px-3 py-2.5 text-encre-douce">{PAYMENT_STATUS_LABELS[payment.status]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card as="section" className="p-4 sm:p-5" aria-labelledby="tenant-history-title">
            <h2 id="tenant-history-title" className="border-b border-bordure pb-3 text-lg font-bold text-encre">Historique</h2>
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
        message={`L’espace passera de ${currentPlan?.name ?? 'son offre actuelle'} à ${nextPlan?.name ?? 'l’offre sélectionnée'} avec effet immédiat (${new Date().toLocaleDateString('fr-SN')}).`}
        confirmation="Confirmer le changement"
        chargement={isSaving}
        onClose={() => setPlanDialogOpen(false)}
        onConfirm={() => void savePlanChange()}
      >
        {nextPlan && (
          <p className="text-sm text-encre-douce">
            Nouveaux plafonds : {nextPlan.limits.maxSpaces} locaux · {nextPlan.limits.maxUsers} membres · {formatFcfa(nextPlan.priceFcfa)} / {nextPlan.billingPeriod === 'YEARLY' ? 'an' : 'mois'} (sans prorata simulé en L1).
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={modulesDialogOpen}
        titre="Mettre à jour les modules activés ?"
        message={`${selectedModules.length} module(s) seront autorisés pour cet espace dès confirmation.`}
        confirmation="Confirmer les modules"
        chargement={isSaving}
        onClose={() => setModulesDialogOpen(false)}
        onConfirm={() => void saveModules()}
      />

      <ConfirmDialog
        open={supportDialogOpen}
        titre="Ouvrir une session d’assistance en lecture seule ?"
        message="Vous pourrez consulter l’espace client sans pouvoir effectuer de modification métier. La session expirera après 30 minutes et sera journalisée."
        confirmation="Ouvrir en lecture seule"
        chargement={isSaving}
        onClose={() => setSupportDialogOpen(false)}
        onConfirm={() => void openSupportSession()}
      >
        <Field
          libelle="Motif de l’assistance (obligatoire)"
          value={supportReason}
          onChange={(event) => setSupportReason(event.target.value)}
          maxLength={200}
          required
        />
      </ConfirmDialog>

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
