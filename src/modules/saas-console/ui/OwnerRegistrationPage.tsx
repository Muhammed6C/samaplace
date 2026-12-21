import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { PlatformPromoCode, PlatformPromotion, SubscriptionPlan, Tenant, TrialPolicy, User } from '@core/contracts/domain-types';
import type { OwnerRegistrationPort } from '@core/contracts/ports';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { isValidSenegalMobile, normalizeSenegalPhone } from '@shared/utils/sn-phone';
import { Button, Card, Field, Message, SelectField } from '@shared/design-system';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

type RegistrationForm = {
  fullName: string;
  phone: string;
  tenantName: string;
  tenantType: Tenant['type'];
  preferredLocale: 'fr' | 'wo';
  planId: string;
  promoCode: string;
};

const INITIAL_FORM: RegistrationForm = {
  fullName: '',
  phone: '',
  tenantName: '',
  tenantType: 'MARKET',
  preferredLocale: 'fr',
  planId: '',
  promoCode: '',
};

type OwnerRegistrationPageProps = {
  onRegistered: (result: Awaited<ReturnType<OwnerRegistrationPort['registerOwner']>>) => Promise<void>;
  invitedUser?: User;
};

export function OwnerRegistrationPage({ onRegistered, invitedUser }: OwnerRegistrationPageProps) {
  const { listPlans, getTrialPolicy, listPromoCodes, listPromotions, registerOwner } = useSaasTenants();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [trialPolicy, setTrialPolicy] = useState<TrialPolicy | null>(null);
  const [promoCodes, setPromoCodes] = useState<PlatformPromoCode[]>([]);
  const [promotions, setPromotions] = useState<PlatformPromotion[]>([]);
  const [form, setForm] = useState<RegistrationForm>(() => ({ ...INITIAL_FORM, fullName: invitedUser?.fullName ?? '', phone: invitedUser?.phone ?? '' }));
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationForm, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([listPlans(), getTrialPolicy(), listPromoCodes(), listPromotions()])
      .then(([activePlans, policy, codes, activePromotions]) => {
        if (!active) return;
        setPlans(activePlans);
        setTrialPolicy(policy);
        setPromoCodes(codes);
        setPromotions(activePromotions);
        const defaultPlanIsActive = activePlans.some((plan) => plan.id === policy.defaultPlanId);
        setForm((current) => ({ ...current, planId: defaultPlanIsActive ? policy.defaultPlanId! : activePlans[0]?.id ?? '' }));
      })
      .catch(() => {
        if (active) setError('Les offres sont momentanément indisponibles. Réessayez plus tard.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listPlans, getTrialPolicy, listPromoCodes, listPromotions]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Renseignez votre nom complet.';
    if (!isValidSenegalMobile(form.phone)) nextErrors.phone = 'Saisissez un numéro mobile sénégalais valide.';
    if (!form.tenantName.trim()) nextErrors.tenantName = 'Donnez un nom à votre espace.';
    if (!form.planId || !plans.some((plan) => plan.id === form.planId)) nextErrors.planId = 'Choisissez une offre active.';
    setErrors(nextErrors);
    setError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await registerOwner({
        fullName: form.fullName.trim(),
        phone: normalizeSenegalPhone(form.phone),
        preferredLocale: form.preferredLocale,
        tenantName: form.tenantName.trim(),
        tenantType: form.tenantType,
        planId: form.planId,
        promoCode: form.promoCode.trim().toUpperCase() || undefined,
      });
      await onRegistered(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Votre espace n’a pas pu être créé. Réessayez.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const selectedPlan = plans.find((plan) => plan.id === form.planId);
  const now = Date.now();
  const automaticPromotion = promotions.find((promotion) => promotion.status === 'ACTIVE'
    && promotion.planIds.includes(form.planId)
    && Date.parse(promotion.startsAt) <= now
    && (!promotion.endsAt || Date.parse(promotion.endsAt) > now)
    && (promotion.maxRedemptions === null || promotion.redemptionCount < promotion.maxRedemptions));
  const normalizedPromoCode = form.promoCode.trim().toUpperCase();
  const selectedPromoCode = promoCodes.find((code) => code.code === normalizedPromoCode
    && code.status === 'ACTIVE' && code.planIds.includes(form.planId)
    && Date.parse(code.startsAt) <= now && (!code.endsAt || Date.parse(code.endsAt) > now)
    && (code.maxRedemptions === null || code.redemptionCount < code.maxRedemptions));
  const priceAfterDiscount = selectedPlan && selectedPromoCode && !automaticPromotion
    ? selectedPromoCode.discount.type === 'PERCENTAGE'
      ? Math.max(0, selectedPlan.priceFcfa - Math.round(selectedPlan.priceFcfa * selectedPromoCode.discount.valueBasisPoints / 10_000))
      : Math.max(0, selectedPlan.priceFcfa - selectedPromoCode.discount.valueFcfa)
    : selectedPlan?.priceFcfa;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to="/" aria-label="Retour à la vitrine SamaPlace" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-primaire no-underline">
          <img src="/samaplace-symbol.png" alt="" width="42" height="42" className="h-10 w-10 object-contain" />
          <span>SamaPlace</span>
        </Link>
        <Link to="/login" className="mt-3 inline-block text-sm font-semibold text-lien">← Déjà membre ? Se connecter</Link>
        <p className="mt-5 text-sm font-semibold text-primaire">Bienvenue sur SamaPlace</p>
        <h1 className="mt-1 text-2xl font-bold text-encre">Créez votre espace de gestion</h1>
        <p className="mt-2 text-sm text-encre-douce">Choisissez une offre et renseignez les informations de votre espace.</p>
      </header>

      {error && <Message ton="erreur" titre="Inscription indisponible">{error}</Message>}
      {isLoading ? (
        <Card className="p-5"><p className="text-sm text-encre-douce">Chargement des offres…</p></Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Card as="section" className="space-y-4 p-4 sm:p-6">
            <h2 className="font-bold text-encre">Votre offre</h2>
            {plans.length === 0 ? (
              <p className="text-sm text-encre-douce">Aucune offre n’est disponible pour le moment.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {plans.map((plan) => (
                  <label
                    key={plan.id}
                    className={`block cursor-pointer rounded-xl border p-4 ${form.planId === plan.id ? 'border-primaire bg-accent-doux' : 'border-bordure bg-carte'}`}
                  >
                    <span className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="plan"
                        value={plan.id}
                        checked={form.planId === plan.id}
                        onChange={() => setForm({ ...form, planId: plan.id })}
                        className="mt-1 size-5 accent-primaire"
                      />
                      <span className="min-w-0">
                        <span className="block font-bold text-encre">{plan.name}</span>
                        <span className="mt-1 block text-sm text-encre-douce">{plan.description}</span>
                        <span className="mt-3 block font-semibold text-primaire">{formatFcfa(plan.priceFcfa)} / {plan.billingPeriod === 'MONTHLY' ? 'mois' : 'an'}</span>
                        <span className="mt-1 block text-xs text-encre-douce">{plan.limits.maxSpaces} locaux · {plan.limits.maxUsers} membres</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
            {errors.planId && <p className="text-sm text-alerte" role="alert">{errors.planId}</p>}
            {automaticPromotion ? (
              <Message ton="succes" titre="Promotion appliquée">
                Une réduction est déjà active sur cette offre. Le champ code promo n’est pas disponible.
              </Message>
            ) : (
              <Field
                libelle="Code promo (facultatif)"
                autoComplete="off"
                value={form.promoCode}
                onChange={(event) => setForm({ ...form, promoCode: event.target.value.toUpperCase() })}
                aide={normalizedPromoCode && !selectedPromoCode ? 'Code indisponible pour cette offre ou cette période.' : selectedPromoCode ? 'Code valide pour cette offre.' : undefined}
              />
            )}
            {trialPolicy?.enabled && (
              <Message ton="info" titre="Essai gratuit">
                {trialPolicy.durationDays} jours d’essai sont prévus après la création de votre espace.
              </Message>
            )}
          </Card>

          <Card as="section" className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
            <h2 className="font-bold text-encre sm:col-span-2">Vos informations</h2>
            <Field
              libelle="Nom complet"
              autoComplete="name"
              value={form.fullName}
              readOnly={Boolean(invitedUser)}
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              erreur={errors.fullName}
              required
            />
            <Field
              libelle="Téléphone mobile sénégalais"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+221 77 123 45 67"
              value={form.phone}
              readOnly={Boolean(invitedUser)}
              onChange={(event) => setForm({ ...form, phone: normalizeSenegalPhone(event.target.value) })}
              erreur={errors.phone}
              required
            />
            <Field
              libelle="Nom de votre espace"
              autoComplete="organization"
              value={form.tenantName}
              onChange={(event) => setForm({ ...form, tenantName: event.target.value })}
              erreur={errors.tenantName}
              required
            />
            <SelectField
              libelle="Type d’organisation"
              value={form.tenantType}
              onChange={(event) => setForm({ ...form, tenantType: event.target.value as Tenant['type'] })}
              options={[
                { valeur: 'MARKET', libelle: 'Marché' },
                { valeur: 'CAMPUS', libelle: 'Campus' },
                { valeur: 'MALL', libelle: 'Centre commercial' },
                { valeur: 'AGENCY', libelle: 'Agence' },
                { valeur: 'MUNICIPALITY', libelle: 'Collectivité' },
              ]}
            />
            <SelectField
              libelle="Langue préférée"
              value={form.preferredLocale}
              onChange={(event) => setForm({ ...form, preferredLocale: event.target.value as RegistrationForm['preferredLocale'] })}
              options={[
                { valeur: 'fr', libelle: 'Français' },
                { valeur: 'wo', libelle: 'Wolof' },
              ]}
            />
          </Card>

          {selectedPlan && trialPolicy?.enabled && (
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-semibold text-encre">Récapitulatif</p>
                <p className="mt-1 text-sm text-encre-douce">{selectedPlan.name} · {trialPolicy.durationDays} jours d’essai gratuit</p>
              </div>
              <span className="text-right"><span className="block font-bold text-primaire">{priceAfterDiscount !== undefined && priceAfterDiscount < selectedPlan.priceFcfa ? <><span className="mr-2 text-sm font-normal text-encre-douce line-through">{formatFcfa(selectedPlan.priceFcfa)}</span>{formatFcfa(priceAfterDiscount)}</> : formatFcfa(selectedPlan.priceFcfa)} / {selectedPlan.billingPeriod === 'MONTHLY' ? 'mois' : 'an'}</span>{automaticPromotion && <span className="text-xs text-succes-texte">Promotion active</span>}</span>
            </Card>
          )}

          <Button type="submit" disabled={plans.length === 0 || isSubmitting} chargement={isSubmitting} texteChargement="Création de votre espace…">
            Créer mon espace
          </Button>
        </form>
      )}
    </main>
  );
}
