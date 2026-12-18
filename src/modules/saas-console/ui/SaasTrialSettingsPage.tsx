import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { SubscriptionPlan, TrialPolicy } from '@core/contracts/domain-types';
import { Button, Card, Field, Message, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

export function SaasTrialSettingsPage() {
  const { getTrialPolicy, saveTrialPolicy, listPlans } = useSaasTenants();
  const [policy, setPolicy] = useState<TrialPolicy | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([getTrialPolicy(), listPlans()])
      .then(([nextPolicy, nextPlans]) => {
        if (!active) return;
        setPolicy(nextPolicy);
        setPlans(nextPlans);
      })
      .catch(() => {
        if (active) setError('Les réglages de l’essai n’ont pas pu être chargés.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getTrialPolicy, listPlans]);

  const availableFeatures = useMemo(
    () => [...new Set(plans.flatMap((plan) => plan.features))].sort((left, right) => left.localeCompare(right)),
    [plans]
  );

  const previewEndDate = useMemo(() => {
    if (!policy) return '';
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + policy.durationDays);
    return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'long' }).format(endDate);
  }, [policy?.durationDays]);

  function toggleFeature(feature: string) {
    if (!policy) return;
    const enabledFeatures = policy.enabledFeatures.includes(feature)
      ? policy.enabledFeatures.filter((item) => item !== feature)
      : [...policy.enabledFeatures, feature];
    setPolicy({ ...policy, enabledFeatures });
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!policy) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await saveTrialPolicy({
        id: 'platform-default',
        enabled: policy.enabled,
        durationDays: policy.durationDays,
        defaultPlanId: policy.defaultPlanId,
        enabledFeatures: policy.enabledFeatures,
      });
      setPolicy(saved);
      setNotice('La politique d’essai a été enregistrée.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Les réglages n’ont pas pu être enregistrés.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to="/saas/tenants" className="text-sm font-semibold text-lien">← Console SaaS</Link>
        <h1 className="mt-2 text-2xl font-bold text-encre">Essai gratuit</h1>
        <p className="mt-1 max-w-2xl text-sm text-encre-douce">
          Définissez la durée et les fonctions disponibles pour les nouveaux espaces en période d’essai.
        </p>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
      {isLoading && (
        <Card className="p-5" aria-busy="true">
          <p className="text-sm text-encre-douce">Chargement des réglages…</p>
        </Card>
      )}

      {!isLoading && policy && (
        <form onSubmit={(event) => void handleSave(event)} className="space-y-5">
          <Card as="section" className="space-y-5 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-bold text-encre">Activer l’essai gratuit</h2>
                <p className="mt-1 text-sm text-encre-douce">Les nouveaux propriétaires pourront découvrir SamaPlace avant de souscrire.</p>
              </div>
              <label className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-bordure-champ px-3 text-sm font-semibold text-encre">
                <input
                  type="checkbox"
                  checked={policy.enabled}
                  onChange={(event) => setPolicy({ ...policy, enabled: event.target.checked })}
                  className="size-5 accent-primaire"
                />
                Activé
              </label>
            </div>

            <Field
              libelle="Durée de l’essai (jours)"
              type="number"
              min="1"
              max="365"
              step="1"
              required
              value={policy.durationDays}
              onChange={(event) => setPolicy({ ...policy, durationDays: Number(event.target.value) })}
              aide="Choisissez une durée comprise entre 1 et 365 jours."
            />

            <SelectField
              libelle="Offre de référence pendant l’essai"
              value={policy.defaultPlanId ?? ''}
              onChange={(event) => setPolicy({ ...policy, defaultPlanId: event.target.value || null })}
              placeholder="Aucune offre sélectionnée"
              options={plans.map((plan) => ({ valeur: plan.id, libelle: plan.name }))}
            />

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-encre">Fonctionnalités accessibles pendant l’essai</legend>
              {availableFeatures.length === 0 ? (
                <p className="text-sm text-encre-douce">Publiez d’abord une offre qui contient des fonctionnalités.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {availableFeatures.map((feature) => (
                    <label key={feature} className="flex min-h-12 items-center gap-3 rounded-xl border border-bordure px-3 text-sm text-encre">
                      <input
                        type="checkbox"
                        checked={policy.enabledFeatures.includes(feature)}
                        onChange={() => toggleFeature(feature)}
                        className="size-5 accent-primaire"
                      />
                      {feature}
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          </Card>

          <Card as="section" className="border-l-4 border-l-primaire bg-accent-doux p-4 sm:p-5" aria-live="polite">
            <h2 className="font-bold text-encre">Aperçu pour une nouvelle inscription</h2>
            <p className="mt-2 text-sm text-encre-douce">
              {policy.enabled
                ? `L’espace pourra utiliser l’offre sélectionnée pendant ${policy.durationDays} jour(s). L’essai se terminerait le ${previewEndDate}.`
                : 'L’essai gratuit est désactivé ; le propriétaire devra choisir une offre lors de son inscription.'}
            </p>
          </Card>

          <Button type="submit" chargement={isSaving} texteChargement="Enregistrement…">Enregistrer les réglages</Button>
        </form>
      )}
    </main>
  );
}
