import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Building2, Check, EyeOff, Globe2, Pencil, Plus, UsersRound } from 'lucide-react';
import type { SubscriptionPlan, TenantSubscription } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Button, Card, ConfirmDialog, EmptyState, Field, Message, Modal, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type PlanForm = {
  id?: string;
  name: string;
  description: string;
  priceFcfa: string;
  billingPeriod: SubscriptionPlan['billingPeriod'];
  maxSpaces: string;
  maxUsers: string;
  features: string;
  status: SubscriptionPlan['status'];
};

const EMPTY_FORM: PlanForm = {
  name: '',
  description: '',
  priceFcfa: '0',
  billingPeriod: 'MONTHLY',
  maxSpaces: '100',
  maxUsers: '5',
  features: '',
  status: 'DRAFT',
};

const STATUS_LABELS: Record<SubscriptionPlan['status'], string> = {
  DRAFT: 'Brouillon',
  ACTIVE: 'Active',
  ARCHIVED: 'Désactivée',
};

export function SaasPlansPage() {
  const { listPlans, savePlan, listSubscriptions } = useSaasTenants();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<TenantSubscription[]>([]);
  const [form, setForm] = useState<PlanForm | null>(null);
  const [planPreview, setPlanPreview] = useState<PlanForm | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<SubscriptionPlan | null>(null);

  async function refresh() {
    const [nextPlans, nextSubscriptions] = await Promise.all([listPlans(true), listSubscriptions()]);
    setPlans(nextPlans.sort((left, right) => left.name.localeCompare(right.name)));
    setSubscriptions(nextSubscriptions);
  }

  useEffect(() => {
    let active = true;
    void Promise.all([listPlans(true), listSubscriptions()])
      .then(([nextPlans, nextSubscriptions]) => {
        if (!active) return;
        setPlans(nextPlans.sort((left, right) => left.name.localeCompare(right.name)));
        setSubscriptions(nextSubscriptions);
      })
      .catch(() => {
        if (active) setError('Les offres n’ont pas pu être chargées. Réessayez plus tard.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listPlans, listSubscriptions]);

  function startEdit(plan?: SubscriptionPlan) {
    setError(null);
    setNotice(null);
    setForm(plan ? {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      priceFcfa: String(plan.priceFcfa),
      billingPeriod: plan.billingPeriod,
      maxSpaces: String(plan.limits.maxSpaces),
      maxUsers: String(plan.limits.maxUsers),
      features: plan.features.join(', '),
      status: plan.status === 'ARCHIVED' ? 'DRAFT' : plan.status,
    } : { ...EMPTY_FORM });
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setError(null);
    setPlanPreview(form);
  }

  async function confirmSavePlan() {
    if (!planPreview) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await savePlan({
        id: planPreview.id,
        name: planPreview.name.trim(),
        description: planPreview.description.trim(),
        priceFcfa: Number(planPreview.priceFcfa),
        billingPeriod: planPreview.billingPeriod,
        limits: { maxSpaces: Number(planPreview.maxSpaces), maxUsers: Number(planPreview.maxUsers) },
        features: planPreview.features.split(',').map((feature) => feature.trim()).filter(Boolean),
        status: planPreview.status,
      });
      await refresh();
      setForm(null);
      setPlanPreview(null);
      setNotice('L’offre a été enregistrée.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’offre n’a pas pu être enregistrée.');
    } finally {
      setIsSaving(false);
    }
  }

  async function archivePlan() {
    if (!archiveTarget) return;
    setError(null);
    try {
      await savePlan({
        id: archiveTarget.id,
        name: archiveTarget.name,
        description: archiveTarget.description,
        priceFcfa: archiveTarget.priceFcfa,
        billingPeriod: archiveTarget.billingPeriod,
        limits: archiveTarget.limits,
        features: archiveTarget.features,
        status: 'ARCHIVED',
      });
      await refresh();
      setNotice('L’offre a été désactivée pour les nouvelles inscriptions.');
      setArchiveTarget(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’offre n’a pas pu être désactivée.');
      setArchiveTarget(null);
    }
  }

  const activeSubscriptionCount = archiveTarget
    ? subscriptions.filter((subscription) => subscription.planId === archiveTarget.id && (subscription.status === 'ACTIVE' || subscription.status === 'TRIAL')).length
    : 0;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link to="/saas" className="text-sm font-semibold text-lien">← Console SaaS</Link>
          <h1 className="mt-2 text-2xl font-bold text-encre">Offres d’abonnement</h1>
          <p className="mt-1 max-w-2xl text-sm text-encre-douce">
            Gérez les tarifs, les capacités et les fonctionnalités incluses dans les offres de la plateforme.
          </p>
        </div>
        {!form && <Button taille="compact" icone="plus" onClick={() => startEdit()}>Créer une offre</Button>}
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      <Modal
        open={form !== null}
        titre={form?.id ? 'Modifier l’offre' : 'Créer une offre'}
        onClose={() => setForm(null)}
        className="max-w-2xl"
      >
        {form && <>
          <p className="text-sm text-encre-douce">Les changements s’appliquent aux prochaines souscriptions.</p>
          <form onSubmit={(event) => void handleSave(event)} className="grid gap-4 sm:grid-cols-2">
            <Field libelle="Nom de l’offre" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={60} />
            <SelectField
              libelle="Statut"
              value={form.status}
              onChange={(event) => setForm({ ...form, status: event.target.value as PlanForm['status'] })}
              options={[
                { valeur: 'DRAFT', libelle: 'Brouillon' },
                { valeur: 'ACTIVE', libelle: 'Publiée' },
              ]}
            />
            <div className="sm:col-span-2">
              <Field libelle="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={240} />
            </div>
            <Field libelle={`Prix de l’abonnement en FCFA · ${form.billingPeriod === 'MONTHLY' ? 'par mois' : 'par an'}`} type="number" min="0" step="1" value={form.priceFcfa} onChange={(event) => setForm({ ...form, priceFcfa: event.target.value })} required />
            <SelectField
              libelle="Périodicité"
              value={form.billingPeriod}
              onChange={(event) => setForm({ ...form, billingPeriod: event.target.value as PlanForm['billingPeriod'] })}
              options={[
                { valeur: 'MONTHLY', libelle: 'Mensuelle' },
                { valeur: 'YEARLY', libelle: 'Annuelle' },
              ]}
            />
            <Field libelle="Nombre maximal de locaux" type="number" min="1" step="1" value={form.maxSpaces} onChange={(event) => setForm({ ...form, maxSpaces: event.target.value })} required />
            <Field libelle="Nombre maximal de membres" type="number" min="1" step="1" value={form.maxUsers} onChange={(event) => setForm({ ...form, maxUsers: event.target.value })} required />
            <div className="sm:col-span-2">
              <Field libelle="Fonctionnalités (séparées par des virgules)" value={form.features} onChange={(event) => setForm({ ...form, features: event.target.value })} aide="Exemple : Gestion multi-sites, Import de locaux" />
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button type="submit" chargement={isSaving} texteChargement="Enregistrement…">Enregistrer l’offre</Button>
              <Button type="button" variante="secondaire" disabled={isSaving} onClick={() => setForm(null)}>Annuler</Button>
            </div>
          </form>
        </>}
      </Modal>

      <ConfirmDialog
        open={planPreview !== null}
        titre={planPreview?.id ? 'Confirmer les changements de l’offre ?' : 'Confirmer la création de l’offre ?'}
        message={planPreview
          ? `${planPreview.name.trim() || 'Offre sans nom'} · ${Number(planPreview.priceFcfa).toLocaleString('fr-SN')} FCFA / ${planPreview.billingPeriod === 'MONTHLY' ? 'mois' : 'an'} · ${planPreview.maxSpaces} locaux · ${planPreview.maxUsers} membres. Les changements du catalogue ne modifient pas automatiquement les abonnements déjà souscrits.`
          : ''}
        confirmation="Confirmer et enregistrer"
        chargement={isSaving}
        onClose={() => setPlanPreview(null)}
        onConfirm={() => void confirmSavePlan()}
      >
        {planPreview?.id && <p className="text-sm text-encre-douce">Cette offre est actuellement associée à {subscriptions.filter((subscription) => subscription.planId === planPreview.id).length} abonnement(s). Leurs quotas et leur cycle ne changeront pas automatiquement.</p>}
      </ConfirmDialog>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Chargement des offres">
          {[0, 1, 2].map((item) => <div key={item} className="h-56 animate-pulse rounded-xl bg-ardoise-100" />)}
        </div>
      ) : plans.length === 0 ? (
        <Card className="p-6">
          <EmptyState titre="Aucune offre configurée" texte="Créez une offre pour définir une première formule de la plateforme." />
        </Card>
      ) : (
        <section aria-label="Offres configurées" className="grid items-stretch gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {plans.map((plan) => {
            const assignedCount = subscriptions.filter((subscription) => subscription.planId === plan.id).length;
            const isActive = plan.status === 'ACTIVE';
            return (
              <article key={plan.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-bordure bg-carte shadow-sm transition-shadow hover:shadow-carte">
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold tracking-tight text-encre">{plan.name}</h2>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${isActive ? 'bg-succes-doux text-succes-texte' : plan.status === 'DRAFT' ? 'bg-attente-doux text-attente' : 'bg-ardoise-100 text-encre-douce'}`}>
                          <BadgeCheck size={13} aria-hidden="true" />{STATUS_LABELS[plan.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium tracking-wide text-encre-douce">PLAN-{plan.id.replace(/^plan_/, '').toUpperCase()}</p>
                    </div>
                    <button type="button" onClick={() => startEdit(plan)} aria-label={`Modifier l’offre ${plan.name}`} title={`Modifier ${plan.name}`} className="grid size-9 shrink-0 place-items-center rounded-lg text-encre-douce transition hover:bg-fond hover:text-primaire focus-visible:outline-2 focus-visible:outline-primaire">
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-encre-douce">{plan.description || 'Aucune description renseignée.'}</p>

                  <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-3xl font-bold tracking-tight text-encre">{formatFcfa(plan.priceFcfa)}</span>
                    <span className="text-sm text-encre-douce">par {plan.billingPeriod === 'MONTHLY' ? 'mois' : 'an'}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-bordure py-3 text-xs text-encre-douce">
                    <span className="inline-flex items-center gap-1.5"><Globe2 size={14} aria-hidden="true" />{isActive ? 'Visible sur la plateforme' : 'Non publiée'}</span>
                    <span className="inline-flex items-center gap-1.5"><UsersRound size={14} aria-hidden="true" />{assignedCount} abonnement{assignedCount === 1 ? '' : 's'}</span>
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.12em] text-encre-douce">Capacités et fonctionnalités</p>
                    <ul className="divide-y divide-bordure/80 text-sm">
                      <li className="flex min-h-10 items-center justify-between gap-3 py-2"><span className="inline-flex items-center gap-2 font-medium text-encre"><UsersRound size={15} className="text-encre-douce" aria-hidden="true" />Membres</span><span className="text-encre-douce">{plan.limits.maxUsers} inclus</span></li>
                      <li className="flex min-h-10 items-center justify-between gap-3 py-2"><span className="inline-flex items-center gap-2 font-medium text-encre"><Building2 size={15} className="text-encre-douce" aria-hidden="true" />Locaux</span><span className="text-encre-douce">{plan.limits.maxSpaces.toLocaleString('fr-SN')} inclus</span></li>
                      {plan.features.map((feature) => <li key={feature} className="flex min-h-10 items-center gap-2 py-2 text-encre"><Check size={15} className="shrink-0 text-succes" aria-hidden="true" /><span>{feature}</span></li>)}
                      {plan.features.length === 0 && <li className="py-3 text-xs text-encre-douce">Aucune fonctionnalité supplémentaire définie.</li>}
                    </ul>
                  </div>

                  <button type="button" onClick={() => startEdit(plan)} className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-bordure text-xs font-semibold text-encre transition hover:border-primaire/40 hover:bg-accent-doux hover:text-primaire">
                    <Plus size={15} aria-hidden="true" /> Gérer les fonctionnalités
                  </button>

                  <p className="mt-3 text-[11px] text-encre-douce">{plan.features.length + 2} capacités · {assignedCount} abonnement{assignedCount === 1 ? '' : 's'} associé{assignedCount === 1 ? '' : 's'}</p>
                </div>

                <footer className="flex items-center justify-between gap-3 border-t border-bordure bg-fond/60 px-5 py-3 sm:px-6">
                  <span className={`inline-flex items-center gap-2 text-xs font-semibold ${isActive ? 'text-succes-texte' : 'text-encre-douce'}`}><span className={`size-2 rounded-full ${isActive ? 'bg-succes' : 'bg-ardoise-400'}`} />{STATUS_LABELS[plan.status]}</span>
                  {plan.status !== 'ARCHIVED' && <button type="button" onClick={() => setArchiveTarget(plan)} aria-label={`Désactiver l’offre ${plan.name}`} title="Ne plus proposer cette offre" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-encre-douce transition hover:bg-white hover:text-alerte"><EyeOff size={15} aria-hidden="true" />Désactiver</button>}
                </footer>
              </article>
            );
          })}
        </section>
      )}

      <ConfirmDialog
        open={archiveTarget !== null}
        titre="Désactiver cette offre ?"
        message={activeSubscriptionCount > 0
          ? `${activeSubscriptionCount} espace(s) utilisent actuellement cette offre. Ils la conservent, mais les nouvelles inscriptions ne pourront plus la choisir.`
          : 'Cette offre ne sera plus proposée aux nouvelles inscriptions. Les données existantes sont conservées.'}
        confirmation="Désactiver l’offre"
        danger
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => void archivePlan()}
      />
    </main>
  );
}
