import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { BillingRule } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import {
  Button,
  Card,
  Field,
  Message,
  SelectField,
  Skeleton,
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

export interface ProprietaireReglesPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
}

export function ProprietaireReglesPage({ ctx, setupPort }: ProprietaireReglesPageProps) {
  const { t } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');

  const [rule, setRule] = useState<RuleDraft>(DEFAULT_RULE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    void setupPort
      .getBillingRule(ctx)
      .then((savedRule) => {
        if (!active || !savedRule) return;
        setRule({
          periodicity: savedRule.periodicity,
          dueDayOfMonth: savedRule.dueDayOfMonth,
          gracePeriodDays: savedRule.gracePeriodDays ?? DEFAULT_RULE.gracePeriodDays,
          prorataMode: savedRule.prorataMode,
          aggregatorFeePercentBp: savedRule.aggregatorFeePercentBp,
          latePenaltyPercentBp: savedRule.latePenaltyPercentBp,
        });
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

  const feePercent = Number((rule.aggregatorFeePercentBp / 100).toFixed(2));
  const penaltyPercent = Number((rule.latePenaltyPercentBp / 100).toFixed(2));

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
        <Skeleton forme="carte" className="h-96" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <Card as="section" className="border border-bordure bg-carte p-5 shadow-carte sm:p-6">
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
          <div className="flex flex-col gap-3 border-b border-bordure pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-doux text-primaire"
                aria-hidden="true"
              >
                <SlidersHorizontal size={20} />
              </span>
              <div>
                <h1 className="text-titre-2 font-extrabold text-primaire">{t('regles.title')}</h1>
                <p className="mt-0.5 text-aide text-encre-douce">{t('regles.subtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRule(DEFAULT_RULE);
                setNotice(null);
                setError(null);
              }}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-bordure bg-carte px-4 text-aide font-bold text-primaire transition hover:bg-glace-50 sm:self-auto"
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>{t('regles.resetDefaults')}</span>
            </button>
          </div>

          <div className="grid items-start gap-5 sm:grid-cols-2">
            <Field
              libelle={t('regles.dueDayLabel')}
              type="number"
              min={1}
              max={28}
              step={1}
              required
              value={rule.dueDayOfMonth}
              onChange={(event) =>
                setRule({
                  ...rule,
                  dueDayOfMonth: Math.min(28, Math.max(1, Number(event.target.value) || 1)),
                })
              }
            />

            <Field
              libelle={t('regles.graceLabel')}
              type="number"
              min={0}
              max={30}
              step={1}
              required
              value={rule.gracePeriodDays}
              onChange={(event) =>
                setRule({
                  ...rule,
                  gracePeriodDays: Math.min(30, Math.max(0, Number(event.target.value) || 0)),
                })
              }
            />

            <Field
              libelle={t('regles.feeLabel')}
              type="number"
              min={0}
              max={10}
              step={0.5}
              required
              value={feePercent}
              onChange={(event) =>
                setRule({
                  ...rule,
                  aggregatorFeePercentBp: Math.min(
                    1000,
                    Math.max(0, Math.round((Number(event.target.value) || 0) * 100))
                  ),
                })
              }
            />

            <Field
              libelle={t('regles.penaltyLabel')}
              type="number"
              min={0}
              max={20}
              step={1}
              required
              value={penaltyPercent}
              onChange={(event) =>
                setRule({
                  ...rule,
                  latePenaltyPercentBp: Math.min(
                    2000,
                    Math.max(0, Math.round((Number(event.target.value) || 0) * 100))
                  ),
                })
              }
            />

            <SelectField
              libelle={t('regles.periodicityLabel')}
              value={rule.periodicity}
              onChange={(event) =>
                setRule({ ...rule, periodicity: event.target.value as RuleDraft['periodicity'] })
              }
              options={[
                { valeur: 'MONTHLY', libelle: t('regles.periodicityMonthly') },
                { valeur: 'WEEKLY', libelle: t('regles.periodicityWeekly') },
                { valeur: 'DAILY', libelle: t('regles.periodicityDaily') },
              ]}
            />

            <SelectField
              libelle={t('regles.prorataLabel')}
              value={rule.prorataMode}
              onChange={(event) =>
                setRule({ ...rule, prorataMode: event.target.value as RuleDraft['prorataMode'] })
              }
              options={[
                { valeur: 'EXACT_DAYS_CEIL', libelle: t('regles.prorataExact') },
                { valeur: 'NONE', libelle: t('regles.prorataNone') },
              ]}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            chargement={saving}
            texteChargement={t('regles.savingButton')}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{t('regles.saveButton')}</span>
            </span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
