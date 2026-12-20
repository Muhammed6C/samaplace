import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { BillingRule } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { calculateFeeFcfa } from '@core/domain-engines/fcfa-money';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  AmountField,
  Button,
  Card,
  Field,
  Message,
  Skeleton,
  formatMontant,
} from '@shared/design-system';

type RuleDraft = Omit<BillingRule, 'id' | 'tenant_id'>;

const DEFAULT_RULE: RuleDraft = {
  periodicity: 'MONTHLY',
  dueDayOfMonth: 5,
  gracePeriodDays: 3,
  prorataMode: 'EXACT_DAYS_CEIL',
  aggregatorFeePercentBp: 100,
  latePenaltyPercentBp: 500,
};

function computeNextDates(dueDay: number, graceDays: number) {
  const safeDay = Math.min(28, Math.max(1, Math.round(dueDay || 1)));
  const safeGrace = Math.min(30, Math.max(0, Math.round(graceDays || 0)));
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), safeDay);
  if (now.getDate() > safeDay) {
    due.setMonth(due.getMonth() + 1);
  }
  const toleranceEnd = new Date(due);
  toleranceEnd.setDate(toleranceEnd.getDate() + safeGrace);
  return { due, toleranceEnd };
}

export interface ProprietaireReglesPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
}

export function ProprietaireReglesPage({ ctx, setupPort }: ProprietaireReglesPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [rule, setRule] = useState<RuleDraft>(DEFAULT_RULE);
  const [sampleRent, setSampleRent] = useState<number | null>(60000);
  const [quickRents, setQuickRents] = useState<number[]>([45000, 60000, 100000]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    void Promise.all([setupPort.getBillingRule(ctx), setupPort.listSpaces(ctx)])
      .then(([savedRule, spaces]) => {
        if (!active) return;
        if (savedRule) {
          setRule({
            periodicity: savedRule.periodicity,
            dueDayOfMonth: savedRule.dueDayOfMonth,
            gracePeriodDays: savedRule.gracePeriodDays ?? DEFAULT_RULE.gracePeriodDays,
            prorataMode: savedRule.prorataMode,
            aggregatorFeePercentBp: savedRule.aggregatorFeePercentBp,
            latePenaltyPercentBp: savedRule.latePenaltyPercentBp,
          });
        }
        const uniqueRents = Array.from(
          new Set(spaces.map((s) => s.monthlyRentFcfa).filter((v) => v > 0))
        ).slice(0, 3);
        if (uniqueRents.length > 0) {
          setSampleRent(uniqueRents[0] ?? 60000);
          setQuickRents(uniqueRents);
        }
      })
      .catch(() => {
        if (active) setError(t('regles.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const rentValue = sampleRent ?? 0;
  const feePercent = Number((rule.aggregatorFeePercentBp / 100).toFixed(2));
  const penaltyPercent = Number((rule.latePenaltyPercentBp / 100).toFixed(2));

  const simulation = useMemo(() => {
    const operatorFeeFcfa = calculateFeeFcfa(rentValue, rule.aggregatorFeePercentBp);
    const totalOnTimeFcfa = rentValue + operatorFeeFcfa;
    const penaltyFcfa = calculateFeeFcfa(rentValue, rule.latePenaltyPercentBp);
    const totalWithPenaltyFcfa = totalOnTimeFcfa + penaltyFcfa;
    const { due, toleranceEnd } = computeNextDates(rule.dueDayOfMonth, rule.gracePeriodDays ?? 0);
    return {
      operatorFeeFcfa,
      totalOnTimeFcfa,
      penaltyFcfa,
      totalWithPenaltyFcfa,
      due,
      toleranceEnd,
    };
  }, [rentValue, rule]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await setupPort.saveBillingRule(ctx, rule);
      setRule({
        periodicity: saved.periodicity,
        dueDayOfMonth: saved.dueDayOfMonth,
        gracePeriodDays: saved.gracePeriodDays,
        prorataMode: saved.prorataMode,
        aggregatorFeePercentBp: saved.aggregatorFeePercentBp,
        latePenaltyPercentBp: saved.latePenaltyPercentBp,
      });
      setNotice(t('regles.saveSuccess'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('regles.saveError'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('regles.loading')}</p>
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton forme="carte" className="h-96" />
          <Skeleton forme="carte" className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-carte border border-bordure bg-carte p-5 shadow-carte">
        <h1 className="text-titre-1 font-extrabold text-primaire">{t('regles.title')}</h1>
        <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('regles.subtitle')}</p>
      </header>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        {/* Colonne gauche : Formulaire simple avec puces rapides */}
        <Card as="section" className="border border-bordure p-5 sm:p-6">
          <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
            <div className="flex items-center gap-2 border-b border-bordure pb-3">
              <SlidersHorizontal size={20} className="text-primaire" aria-hidden="true" />
              <h2 className="text-titre-3 font-bold text-primaire">{t('workspace.sections.regles')}</h2>
            </div>

            {/* Jour d'échéance */}
            <div className="space-y-2.5">
              <Field
                libelle={t('regles.dueDayLabel')}
                aide={t('regles.dueDayHelp')}
                type="number"
                min={1}
                max={28}
                step={1}
                required
                value={rule.dueDayOfMonth}
                onChange={(event) =>
                  setRule({ ...rule, dueDayOfMonth: Math.min(28, Math.max(1, Number(event.target.value) || 1)) })
                }
              />
              <div className="sp-puces">
                {[1, 5, 10, 15].map((day) => (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={rule.dueDayOfMonth === day}
                    onClick={() => setRule({ ...rule, dueDayOfMonth: day })}
                    className="sp-puce"
                  >
                    {t('regles.dayPrefix', { day })}
                  </button>
                ))}
              </div>
            </div>

            {/* Délai de tolérance */}
            <div className="space-y-2.5">
              <Field
                libelle={t('regles.graceLabel')}
                aide={t('regles.graceHelp')}
                type="number"
                min={0}
                max={30}
                step={1}
                required
                value={rule.gracePeriodDays}
                onChange={(event) =>
                  setRule({ ...rule, gracePeriodDays: Math.min(30, Math.max(0, Number(event.target.value) || 0)) })
                }
              />
              <div className="sp-puces">
                {[0, 3, 5, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={rule.gracePeriodDays === days}
                    onClick={() => setRule({ ...rule, gracePeriodDays: days })}
                    className="sp-puce"
                  >
                    {t('regles.daysUnit', { count: days })}
                  </button>
                ))}
              </div>
            </div>

            {/* Frais Mobile Money & Pénalité */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <Field
                  libelle={t('regles.feeLabel')}
                  aide={t('regles.feeHelp')}
                  type="number"
                  min={0}
                  max={10}
                  step={0.5}
                  required
                  value={feePercent}
                  onChange={(event) =>
                    setRule({
                      ...rule,
                      aggregatorFeePercentBp: Math.min(1000, Math.max(0, Math.round((Number(event.target.value) || 0) * 100))),
                    })
                  }
                />
                <div className="sp-puces">
                  {[0, 1, 1.5, 2].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      aria-pressed={rule.aggregatorFeePercentBp === Math.round(pct * 100)}
                      onClick={() => setRule({ ...rule, aggregatorFeePercentBp: Math.round(pct * 100) })}
                      className="sp-puce"
                    >
                      {pct} %
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <Field
                  libelle={t('regles.penaltyLabel')}
                  aide={t('regles.penaltyHelp')}
                  type="number"
                  min={0}
                  max={20}
                  step={1}
                  required
                  value={penaltyPercent}
                  onChange={(event) =>
                    setRule({
                      ...rule,
                      latePenaltyPercentBp: Math.min(2000, Math.max(0, Math.round((Number(event.target.value) || 0) * 100))),
                    })
                  }
                />
                <div className="sp-puces">
                  {[0, 5, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      aria-pressed={rule.latePenaltyPercentBp === pct * 100}
                      onClick={() => setRule({ ...rule, latePenaltyPercentBp: pct * 100 })}
                      className="sp-puce"
                    >
                      {pct} %
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button type="submit" chargement={saving} texteChargement={t('regles.savingButton')}>
              {t('regles.saveButton')}
            </Button>
          </form>
        </Card>

        {/* Colonne droite : Simulateur en direct */}
        <Card as="section" className="space-y-5 border border-bordure p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <Sparkles size={20} />
            </span>
            <div>
              <h2 className="text-titre-3 font-bold text-primaire">{t('regles.simulatorTitle')}</h2>
              <p className="mt-0.5 text-aide text-encre-douce">{t('regles.simulatorSubtitle')}</p>
            </div>
          </div>

          <AmountField
            libelle={t('regles.sampleRentLabel')}
            valeur={sampleRent}
            onChange={setSampleRent}
            rapides={quickRents.map((amount) => ({
              libelle: formatMontant(amount),
              valeur: amount,
            }))}
          />

          {/* Carte bleu roi Wave-style pour le total à payer */}
          <div className="rounded-carte bg-primaire p-5 text-sur-primaire shadow-carte">
            <p className="text-aide font-semibold text-sur-primaire/85">{t('regles.totalOnTime')}</p>
            <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-sur-primaire">
              {formatMontant(simulation.totalOnTimeFcfa)}
            </p>
            <dl className="mt-4 space-y-2 border-t border-carte/20 pt-3 text-aide">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sur-primaire/80">{t('regles.baseRent')}</dt>
                <dd className="font-bold tabular-nums">{formatMontant(rentValue)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-sur-primaire/80">
                  {t('regles.operatorFee', { percent: feePercent })}
                </dt>
                <dd className="font-bold tabular-nums">+ {formatMontant(simulation.operatorFeeFcfa)}</dd>
              </div>
            </dl>
          </div>

          {/* Dates calculées */}
          <div className="flex items-start gap-3 rounded-carte border border-bordure bg-glace-50 p-4">
            <CalendarDays size={20} className="mt-0.5 shrink-0 text-primaire" aria-hidden="true" />
            <div className="space-y-1 text-aide">
              <p className="font-bold text-encre">
                {t('regles.nextDueDate')} :{' '}
                <span className="text-primaire">
                  {formatLocalizedDate(simulation.due, { dateStyle: 'long' }, activeLocale)}
                </span>
              </p>
              <p className="text-encre-douce">
                {t('regles.toleranceUntil', {
                  date: formatLocalizedDate(simulation.toleranceEnd, { dateStyle: 'long' }, activeLocale),
                })}
              </p>
            </div>
          </div>

          {/* Scénario retard */}
          <div className="rounded-carte border border-bordure bg-alerte-doux p-4 text-aide">
            <p className="font-bold text-alerte">{t('regles.lateScenarioTitle')}</p>
            <div className="mt-2 flex items-center justify-between gap-2 text-alerte">
              <span>{t('regles.latePenaltyLine', { percent: penaltyPercent })}</span>
              <span className="font-bold tabular-nums">+ {formatMontant(simulation.penaltyFcfa)}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-alerte/20 pt-2 text-corps-fort font-extrabold text-alerte">
              <span>{t('regles.totalWithPenalty')}</span>
              <span className="tabular-nums">{formatMontant(simulation.totalWithPenaltyFcfa)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
