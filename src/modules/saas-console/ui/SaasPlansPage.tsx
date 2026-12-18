import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { SubscriptionPlan, TenantSubscription } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Button, Card, ConfirmDialog, EmptyState, Field, Message, SelectField } from '@shared/design-system';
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
  ACTIVE: 'Publié',
  ARCHIVED: 'Désactivé',
};

export function SaasPlansPage() {
  const { listPlans, savePlan, listSubscriptions } = useSaasTenants();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<TenantSubscription[]>([]);
  const [form, setForm] = useState<PlanForm | null>(null);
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
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await savePlan({
        id: form.id,
        name: form.name.trim(),
        description: form.description.trim(),
        priceFcfa: Number(form.priceFcfa),
        billingPeriod: form.billingPeriod,
        limits: { maxSpaces: Number(form.maxSpaces), maxUsers: Number(form.maxUsers) },
        features: form.features.split(',').map((feature) => feature.trim()).filter(Boolean),
        status: form.status,
      });
      await refresh();
      setForm(null);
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
          <Link to="/saas/tenants" className="text-sm font-semibold text-lien">← Console SaaS</Link>
          <h1 className="mt-2 text-2xl font-bold text-encre">Offres d’abonnement</h1>
          <p className="mt-1 max-w-2xl text-sm text-encre-douce">
            Gérez les offres visibles lors de l’inscription des propriétaires. Les tarifs sont simulés dans ce prototype.
          </p>
        </div>
        {!form && <Button taille="compact" icone="plus" onClick={() => startEdit()}>Créer une offre</Button>}
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      {form && (
        <Card as="section" className="p-4 sm:p-6" aria-labelledby="plan-form-title">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 id="plan-form-title" className="text-lg font-bold text-encre">{form.id ? 'Modifier l’offre' : 'Nouvelle offre'}</h2>
              <p className="mt-1 text-sm text-encre-douce">Les changements s’appliquent aux prochaines inscriptions.</p>
            </div>
            <Button variante="discret" taille="compact" onClick={() => setForm(null)}>Fermer</Button>
          </div>
          <form onSubmit={(event) => void handleSave(event)} className="grid gap-4 md:grid-cols-2">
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
            <div className="md:col-span-2">
              <Field libelle="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={240} />
            </div>
            <Field libelle="Prix mensuel (FCFA)" type="number" min="0" step="1" value={form.priceFcfa} onChange={(event) => setForm({ ...form, priceFcfa: event.target.value })} required />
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
            <div className="md:col-span-2">
              <Field libelle="Fonctionnalités (séparées par des virgules)" value={form.features} onChange={(event) => setForm({ ...form, features: event.target.value })} aide="Exemple : Gestion multi-sites, Import de locaux" />
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <Button type="submit" chargement={isSaving} texteChargement="Enregistrement…">Enregistrer l’offre</Button>
              <Button type="button" variante="secondaire" onClick={() => setForm(null)}>Annuler</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Chargement des offres">
          {[0, 1, 2].map((item) => <div key={item} className="h-56 animate-pulse rounded-xl bg-ardoise-100" />)}
        </div>
      ) : plans.length === 0 ? (
        <Card className="p-6">
          <EmptyState titre="Aucune offre configurée" texte="Créez une offre pour la proposer aux propriétaires lors de leur inscription." />
        </Card>
      ) : (
        <section aria-label="Offres configurées" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => {
            const assignedCount = subscriptions.filter((subscription) => subscription.planId === plan.id).length;
            return (
              <Card as="article" key={plan.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-encre">{plan.name}</h2>
                    <p className="mt-1 text-sm text-encre-douce">{plan.description || 'Aucune description.'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${plan.status === 'ACTIVE' ? 'bg-succes-doux text-succes-texte' : 'bg-ardoise-100 text-encre-douce'}`}>
                    {STATUS_LABELS[plan.status]}
                  </span>
                </div>
                <p className="mt-5 text-2xl font-bold text-primaire">{formatFcfa(plan.priceFcfa)}</p>
                <p className="text-sm text-encre-douce">{plan.billingPeriod === 'MONTHLY' ? 'par mois' : 'par an'}</p>
                <div className="mt-4 space-y-1 text-sm text-encre-douce">
                  <p>Jusqu’à {plan.limits.maxSpaces} locaux</p>
                  <p>Jusqu’à {plan.limits.maxUsers} membres</p>
                  {plan.features.map((feature) => <p key={feature}>• {feature}</p>)}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-bordure pt-4">
                  <span className="text-xs text-encre-douce">{assignedCount} espace(s) associé(s)</span>
                  <div className="flex gap-2">
                    <Button variante="secondaire" taille="compact" onClick={() => startEdit(plan)}>Modifier</Button>
                    {plan.status !== 'ARCHIVED' && (
                      <Button variante="discret" taille="compact" onClick={() => setArchiveTarget(plan)}>Désactiver</Button>
                    )}
                  </div>
                </div>
              </Card>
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
