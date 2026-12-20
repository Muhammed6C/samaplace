import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { BillingRule } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { calculateFeeFcfa, formatFcfa } from '@core/domain-engines/fcfa-money';
import { Button, Card, Field, Message } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

const DEFAULT_RULE: Omit<BillingRule, 'id' | 'tenant_id'> = {
  periodicity: 'MONTHLY',
  dueDayOfMonth: 5,
  gracePeriodDays: 3,
  prorataMode: 'EXACT_DAYS_CEIL',
  aggregatorFeePercentBp: 100,
  latePenaltyPercentBp: 500,
};

function nextDueDate(day: number) {
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), day);
  if (now.getDate() > day) due.setMonth(due.getMonth() + 1);
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'long' }).format(due);
}

export function RentRulesPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const setup = useInstitutionSetup(ctx);
  const [rule, setRule] = useState<Omit<BillingRule, 'id' | 'tenant_id'> | null>(null);
  const [sampleRent, setSampleRent] = useState(45000);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([setup.getBillingRule(), setup.listSpaces()])
      .then(([savedRule, spaces]) => {
        if (!active) return;
        const ruleValues = savedRule ? {
          periodicity: savedRule.periodicity,
          dueDayOfMonth: savedRule.dueDayOfMonth,
          gracePeriodDays: savedRule.gracePeriodDays,
          prorataMode: savedRule.prorataMode,
          aggregatorFeePercentBp: savedRule.aggregatorFeePercentBp,
          latePenaltyPercentBp: savedRule.latePenaltyPercentBp,
        } : DEFAULT_RULE;
        setRule({ ...DEFAULT_RULE, ...ruleValues, gracePeriodDays: ruleValues.gracePeriodDays ?? DEFAULT_RULE.gracePeriodDays });
        const exampleSpace = spaces.find((space) => space.monthlyRentFcfa > 0) ?? spaces[0];
        if (exampleSpace) setSampleRent(exampleSpace.monthlyRentFcfa);
      })
      .catch(() => {
        if (active) setError('Les règles de loyer n’ont pas pu être chargées.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const fee = useMemo(() => rule ? calculateFeeFcfa(sampleRent, rule.aggregatorFeePercentBp) : 0, [rule, sampleRent]);
  const total = sampleRent + fee;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rule) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await setup.saveBillingRule(rule);
      setRule({
        periodicity: saved.periodicity,
        dueDayOfMonth: saved.dueDayOfMonth,
        gracePeriodDays: saved.gracePeriodDays,
        prorataMode: saved.prorataMode,
        aggregatorFeePercentBp: saved.aggregatorFeePercentBp,
        latePenaltyPercentBp: saved.latePenaltyPercentBp,
      });
      setNotice('Les règles de loyer et de frais ont été enregistrées.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Les règles n’ont pas pu être enregistrées.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to={`/app/${tenant}/setup`} className="text-sm font-semibold text-lien">← Configuration de l’espace</Link>
        <h1 className="mt-2 text-2xl font-bold text-encre">Règles de loyer et frais</h1>
        <p className="mt-1 text-sm text-encre-douce">Choisissez l’échéance et le délai accordé avant pénalité. Le calcul ci-dessous est une simulation.</p>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}
      {isLoading && <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement des réglages…</p></Card>}

      {!isLoading && rule && (
        <form onSubmit={(event) => void handleSave(event)} className="space-y-5">
          <Card as="section" className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
            <Field
              libelle="Jour d’échéance du mois"
              type="number"
              min="1"
              max="28"
              step="1"
              required
              value={rule.dueDayOfMonth}
              onChange={(event) => setRule({ ...rule, dueDayOfMonth: Number(event.target.value) })}
              aide="Choisissez un jour entre le 1er et le 28 pour éviter les mois trop courts."
            />
            <Field
              libelle="Délai de tolérance (jours)"
              type="number"
              min="0"
              max="30"
              step="1"
              required
              value={rule.gracePeriodDays ?? 0}
              onChange={(event) => setRule({ ...rule, gracePeriodDays: Number(event.target.value) })}
            />
            <Field
              libelle="Frais Mobile Money (%)"
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              value={rule.aggregatorFeePercentBp / 100}
              onChange={(event) => setRule({ ...rule, aggregatorFeePercentBp: Math.round(Number(event.target.value) * 100) })}
              aide="Valeur enregistrée en points de base pour conserver un calcul entier en FCFA."
            />
            <Field
              libelle="Pénalité de retard (%)"
              type="number"
              min="0"
              max="100"
              step="0.01"
              required
              value={rule.latePenaltyPercentBp / 100}
              onChange={(event) => setRule({ ...rule, latePenaltyPercentBp: Math.round(Number(event.target.value) * 100) })}
            />
          </Card>

          <Card as="section" className="space-y-4 p-4 sm:p-6">
            <div>
              <h2 className="font-bold text-encre">Exemple en direct</h2>
              <p className="mt-1 text-sm text-encre-douce">La simulation utilise un local de votre espace si disponible.</p>
            </div>
            <Field
              libelle="Loyer exemple (FCFA)"
              type="number"
              min="0"
              step="1"
              value={sampleRent}
              onChange={(event) => setSampleRent(Number(event.target.value))}
            />
            <dl className="grid gap-3 rounded-xl bg-fond p-4 text-sm sm:grid-cols-2">
              <div><dt className="text-encre-douce">Loyer mensuel</dt><dd className="mt-1 font-semibold text-encre">{formatFcfa(sampleRent)}</dd></div>
              <div><dt className="text-encre-douce">Frais Mobile Money estimés</dt><dd className="mt-1 font-semibold text-encre">{formatFcfa(fee)}</dd></div>
              <div><dt className="text-encre-douce">Total simulé à payer</dt><dd className="mt-1 text-lg font-bold text-primaire">{formatFcfa(total)}</dd></div>
              <div><dt className="text-encre-douce">Prochaine échéance</dt><dd className="mt-1 font-semibold text-encre">Le {nextDueDate(rule.dueDayOfMonth)}</dd></div>
              <div><dt className="text-encre-douce">Fin du délai de tolérance</dt><dd className="mt-1 font-semibold text-encre">{rule.gracePeriodDays} jour(s) après l’échéance</dd></div>
            </dl>
          </Card>

          <Button type="submit" chargement={isSaving} texteChargement="Enregistrement…">Enregistrer les règles</Button>
        </form>
      )}
    </main>
  );
}
