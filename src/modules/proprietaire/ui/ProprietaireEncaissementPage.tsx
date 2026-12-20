import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Wallet } from 'lucide-react';
import type { PayoutConfiguration } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import {
  Badge,
  Button,
  Card,
  Field,
  Message,
  ProgressBar,
  Skeleton,
} from '@shared/design-system';

const PROVIDERS: Array<{ value: PayoutConfiguration['provider']; label: string }> = [
  { value: 'WAVE', label: 'Wave' },
  { value: 'ORANGE_MONEY', label: 'Orange Money' },
  { value: 'FREE_MONEY', label: 'Free Money' },
  { value: 'BANK', label: 'Banque' },
];

export interface ProprietaireEncaissementPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  onNavigate: (section: 'biens' | 'regles') => void;
}

export function ProprietaireEncaissementPage({
  ctx,
  setupPort,
  onNavigate,
}: ProprietaireEncaissementPageProps) {
  const { t } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');

  const [configuration, setConfiguration] = useState<PayoutConfiguration | null>(null);
  const [hasProperties, setHasProperties] = useState(false);
  const [hasRules, setHasRules] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [provider, setProvider] = useState<PayoutConfiguration['provider']>('WAVE');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountIdentifier, setAccountIdentifier] = useState('');
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  async function refresh() {
    const [payout, sites, zones, spaces, rule] = await Promise.all([
      setupPort.getPayoutConfiguration(ctx),
      setupPort.listSites(ctx),
      setupPort.listZones(ctx),
      setupPort.listSpaces(ctx),
      setupPort.getBillingRule(ctx),
    ]);
    setConfiguration(payout);
    if (payout) {
      setProvider(payout.provider);
      setAccountHolder(payout.accountHolder);
    }
    setHasProperties(sites.length > 0 && zones.length > 0 && spaces.length > 0);
    setHasRules(rule !== null);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void refresh()
      .catch(() => {
        if (active) setError(t('encaissement.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const payoutVerified = configuration?.status === 'VERIFIED';
  const checklistSteps = [
    {
      key: 'properties',
      label: t('encaissement.stepProperties'),
      done: hasProperties,
      target: 'biens' as const,
    },
    {
      key: 'rules',
      label: t('encaissement.stepRules'),
      done: hasRules,
      target: 'regles' as const,
    },
    {
      key: 'payout',
      label: t('encaissement.stepPayout'),
      done: payoutVerified,
      target: null,
    },
  ];
  const doneCount = checklistSteps.filter((s) => s.done).length;
  const allComplete = doneCount === checklistSteps.length;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await setupPort.savePayoutConfiguration(ctx, {
        provider,
        accountHolder,
        accountIdentifier,
      });
      setConfiguration(saved);
      setAccountIdentifier('');
      setCode('');
      setNotice(t('encaissement.savedNotice'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('encaissement.saveError'));
    } finally {
      setSaving(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVerifying(true);
    setError(null);
    setNotice(null);
    try {
      const verified = await setupPort.verifyPayoutConfiguration(ctx, code);
      setConfiguration(verified);
      setCode('');
      setNotice(t('encaissement.verifiedNotice'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('encaissement.verifyError'));
    } finally {
      setVerifying(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('encaissement.loading')}</p>
        <Skeleton forme="carte" className="h-44" />
        <Skeleton forme="carte" className="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-carte border border-bordure bg-carte p-5 shadow-carte">
        <h1 className="text-titre-1 font-extrabold text-primaire">{t('encaissement.title')}</h1>
        <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('encaissement.subtitle')}</p>
      </header>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      {/* Liste de contrôle d'activation des paiements */}
      <Card as="section" className="space-y-4 border border-bordure p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-titre-3 font-bold text-primaire">{t('encaissement.checklistTitle')}</h2>
          <Badge statut={allComplete ? 'paye' : 'attente'}>
            {doneCount} / {checklistSteps.length}
          </Badge>
        </div>

        <ProgressBar
          valeur={doneCount / checklistSteps.length}
          libelle={allComplete ? t('encaissement.checklistComplete') : t('encaissement.checklistBlocked')}
        />

        {!allComplete && (
          <Message ton="attente" titre={t('encaissement.checklistBlocked')} />
        )}

        <ul className="space-y-2">
          {checklistSteps.map((step) => (
            <li
              key={step.key}
              className="flex items-center justify-between gap-3 rounded-petit bg-glace-50 px-3.5 py-2.5"
            >
              <span className="flex items-center gap-2.5 text-aide font-semibold text-encre">
                {step.done ? (
                  <CheckCircle2 size={18} className="shrink-0 text-succes-texte" aria-hidden="true" />
                ) : (
                  <Lock size={18} className="shrink-0 text-attente" aria-hidden="true" />
                )}
                {step.label}
              </span>
              {!step.done && step.target && (
                <button
                  type="button"
                  onClick={() => onNavigate(step.target)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-petit px-2 text-aide font-bold text-primaire hover:bg-accent-doux"
                >
                  <span>{t('encaissement.goToStep')}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        {/* Formulaire compte */}
        <Card as="section" className="border border-bordure p-5 sm:p-6">
          <form onSubmit={(event) => void handleSave(event)} className="space-y-5">
            <div className="flex items-center gap-2 border-b border-bordure pb-3">
              <Wallet size={20} className="text-primaire" aria-hidden="true" />
              <h2 className="text-titre-3 font-bold text-primaire">{t('encaissement.formTitle')}</h2>
            </div>

            <div className="space-y-2">
              <p className="sp-libelle">{t('encaissement.providerLabel')}</p>
              <div className="grid grid-cols-2 gap-2">
                {PROVIDERS.map((item) => {
                  const active = provider === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setProvider(item.value)}
                      className={`min-h-12 rounded-bouton border-2 px-3 text-bouton-compact font-bold transition ${
                        active
                          ? 'border-primaire bg-accent-doux text-primaire shadow-carte'
                          : 'border-bordure bg-carte text-encre-douce hover:border-primaire/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Field
              libelle={t('encaissement.holderLabel')}
              placeholder={t('encaissement.holderPlaceholder')}
              required
              value={accountHolder}
              onChange={(event) => setAccountHolder(event.target.value)}
              autoComplete="name"
            />

            <Field
              libelle={t('encaissement.identifierLabel')}
              placeholder={t('encaissement.identifierPlaceholder')}
              aide={t('encaissement.identifierHelp')}
              required
              inputMode="numeric"
              minLength={8}
              maxLength={34}
              value={accountIdentifier}
              onChange={(event) => setAccountIdentifier(event.target.value)}
              autoComplete="off"
            />

            <Button type="submit" chargement={saving} texteChargement={t('encaissement.savingButton')}>
              {t('encaissement.saveButton')}
            </Button>
          </form>
        </Card>

        {/* Statut actuel + Double vérification */}
        <div className="space-y-6">
          {configuration && (
            <Card
              className={`p-5 sm:p-6 ${
                payoutVerified
                  ? 'bg-primaire text-sur-primaire'
                  : 'border border-attente bg-attente-doux text-attente'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`text-aide font-semibold ${payoutVerified ? 'text-sur-primaire/80' : 'text-attente'}`}>
                    {t('encaissement.currentTitle')}
                  </p>
                  <p className="mt-1 text-titre-2 font-extrabold">
                    {PROVIDERS.find((p) => p.value === configuration.provider)?.label ?? configuration.provider}
                  </p>
                </div>
                <Badge statut={payoutVerified ? 'paye' : 'attente'}>
                  {payoutVerified ? t('encaissement.statusVerified') : t('encaissement.statusPending')}
                </Badge>
              </div>
              <p className={`mt-4 text-corps-fort font-bold ${payoutVerified ? 'text-sur-primaire' : 'text-encre'}`}>
                {configuration.accountHolder}
              </p>
              <p className={`mt-1 text-aide tabular-nums ${payoutVerified ? 'text-sur-primaire/85' : 'text-encre-douce'}`}>
                •••• {configuration.accountLast4}
              </p>
            </Card>
          )}

          {configuration && !payoutVerified && (
            <Card as="section" className="border border-bordure p-5 sm:p-6">
              <form onSubmit={(event) => void handleVerify(event)} className="space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={20} className="text-primaire" aria-hidden="true" />
                  <h2 className="text-titre-3 font-bold text-primaire">{t('encaissement.verifyTitle')}</h2>
                </div>
                <p className="rounded-petit bg-glace-50 px-3 py-2 text-aide font-semibold text-primaire">
                  {t('encaissement.verifyHint')}
                </p>
                <Field
                  libelle={t('encaissement.verifyLabel')}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
                <Button type="submit" chargement={verifying} texteChargement={t('encaissement.verifyingButton')}>
                  {t('encaissement.verifyButton')}
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
