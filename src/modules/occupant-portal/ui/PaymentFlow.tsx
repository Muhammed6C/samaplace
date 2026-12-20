import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import type { MobileMoneyProvider } from '@core/contracts/domain-types';
import {
  Badge,
  Button,
  Card,
  Field,
  Icon,
  Message,
  Spinner,
  formatMontant,
  formatNombre,
  formatTelephone,
} from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { PROVIDER_IDS, PROVIDER_NAME_KEYS, PROVIDER_NOTE_KEYS } from '../domain/providers';
import { computePaymentBreakdown, formatShortDate, periodMonthLabel } from '../domain/rent-view';
import {
  LanguagePill,
  PortalError,
  PortalLoading,
  PortalSteps,
  ProviderLogo,
  SuccessCheck,
  useReceiptQrCode,
} from './PortalBits';
import { downloadReceiptHtml, shareReceipt } from './receipt-export';

type FlowStep = 0 | 1 | 2;

function extractLocalNineDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('221') && digits.length >= 12) {
    return digits.slice(3, 12);
  }
  return digits.slice(0, 9);
}

function isValidLocalPhone(digits: string): boolean {
  return /^7\d{8}$/.test(digits);
}

export function PaymentFlow({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const {
    loading,
    loadError,
    refresh,
    selectedView,
    occupant,
    intents,
    paymentsEnabled,
    feeBp,
    payment,
    hasPendingPayment,
    resetPayment,
    refreshPending,
    pay,
  } = controller;

  const current = selectedView?.current ?? null;
  const remaining = current?.remainingFcfa ?? 0;
  const installmentId = current?.installment.id ?? null;

  const [step, setStep] = useState<FlowStep>(0);
  const [amount, setAmount] = useState<number | null>(remaining > 0 ? remaining : null);
  const [provider, setProvider] = useState<MobileMoneyProvider | null>('WAVE');
  const [phoneDigits, setPhoneDigits] = useState<string>(() =>
    occupant ? extractLocalNineDigits(occupant.phone) : ''
  );
  const [receiptFeedback, setReceiptFeedback] = useState<string | null>(null);

  const successReceipt =
    payment.phase === 'success'
      ? payment.receipt ?? selectedView?.currentReceipt ?? null
      : null;
  const { verifyUrl, qrDataUrl, qrFailed } = useReceiptQrCode(successReceipt?.receiptNumber);

  // On arrive sur un écran neuf : un succès ou une erreur précédents ne doivent pas rester affichés.
  useEffect(() => {
    if (payment.phase === 'success' || payment.phase === 'error') resetPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement d'échéance (ou arrivée des données) : le montant repart du reste à payer.
  useEffect(() => {
    setStep(0);
    setProvider('WAVE');
    setAmount(remaining > 0 ? remaining : null);
    setReceiptFeedback(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [installmentId]);

  useEffect(() => {
    if (occupant && phoneDigits === '') {
      setPhoneDigits(extractLocalNineDigits(occupant.phone));
    }
  }, [occupant, phoneDigits]);

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const month = current ? periodMonthLabel(current.installment.periodLabel) : null;
  const rentLabel = month ? t('home.rentOf', { month }) : t('home.rentFallback');
  const amountIsValid = amount !== null && amount > 0 && amount <= remaining;
  const phoneIsValid = isValidLocalPhone(phoneDigits);
  const formattedLocalPhone = formatTelephone(phoneDigits);
  const e164Phone = `+221${phoneDigits}`;

  const displayStep: FlowStep =
    step === 2 && (provider === null || amount === null || !amountIsValid || !phoneIsValid)
      ? 1
      : step;
  const breakdown = computePaymentBreakdown(amount ?? 0, feeBp);

  function handleBack() {
    if (displayStep === 0) navigate('/portal/accueil');
    else if (displayStep === 1) setStep(0);
    else setStep(1);
  }

  function handleRetry() {
    const code = payment.errorCode;
    resetPayment();
    if (code === 'AMOUNT_TOO_HIGH' || code === 'AMOUNT_INVALID') {
      setAmount(null);
      setStep(0);
    } else {
      setStep(2);
    }
  }

  function goHome() {
    resetPayment();
    navigate('/portal/accueil');
  }

  if (payment.phase === 'success') {
    const receipt = successReceipt;
    const totalPaidFcfa = receipt
      ? receipt.amountPaidFcfa + receipt.feeFcfa
      : breakdown.totalFcfa;
    const paidAtText = receipt
      ? formatShortDate(new Date(receipt.issuedAt))
      : formatShortDate(new Date());
    const smsPhone = formattedLocalPhone || formatTelephone(occupant?.phone ?? '');

    async function onShareSuccessReceipt() {
      if (!receipt) return;
      const result = await shareReceipt({ receipt, verifyUrl, t });
      if (result === 'shared') setReceiptFeedback(t('receipt.shared'));
      else if (result === 'copied') setReceiptFeedback(t('receipt.copied'));
      else if (result === 'fallback') {
        setReceiptFeedback(t('receipt.copyFallback', { number: receipt.receiptNumber }));
      } else if (result === 'error') {
        setReceiptFeedback(t('receipt.shareError'));
      }
    }

    function onDownloadSuccessReceipt() {
      if (!receipt || !selectedView) return;
      const ok = downloadReceiptHtml({
        receipt,
        installments: selectedView.installments,
        intents,
        qrDataUrl,
        verifyUrl,
        t,
      });
      setReceiptFeedback(ok ? t('receipt.downloaded') : t('receipt.downloadError'));
    }

    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>

        <main className="grid flex-1 content-start gap-4 px-4 pb-6 pt-3">
          <div className="grid justify-items-center gap-2 text-center">
            <SuccessCheck />
            <h1 className="text-titre-1 text-primaire">{t('pay.successTitle')}</h1>
            <p className="text-corps text-encre-douce">
              {t('pay.smsSentTo', { phone: smsPhone })}
            </p>
          </div>

          {receipt && (
            <Card as="article" className="op-apparition grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="grid min-w-0 flex-1 gap-1.5">
                  <div>
                    <Badge statut="paye">{t('status.paid')}</Badge>
                  </div>
                  <p className="text-corps-fort text-primaire break-all">
                    {t('receipt.number')} · {receipt.receiptNumber}
                  </p>
                  <p className="text-aide text-encre-douce">
                    {t('home.paidOn', { date: paidAtText })}
                  </p>
                  <p className="text-corps text-encre">
                    {t('pay.receiptPeriodLine', {
                      space: selectedView.space.code,
                      rent: rentLabel,
                    })}
                  </p>
                  <p className="text-titre-2 tabular-nums text-encre">
                    {formatMontant(totalPaidFcfa)}
                  </p>
                </div>

                <div className="shrink-0">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={t('receipt.qrAlt', { number: receipt.receiptNumber })}
                      width={116}
                      height={116}
                      className="op-qr-compact"
                    />
                  ) : !qrFailed ? (
                    <div className="op-qr-compact op-qr--loading">
                      <Spinner label={t('common.loading')} taille="petit" />
                    </div>
                  ) : null}
                </div>
              </div>
              {qrFailed && <p className="text-aide text-encre-douce">{t('receipt.qrError')}</p>}
            </Card>
          )}

          {receiptFeedback && (
            <p role="status" className="text-center text-aide text-encre-douce">
              {receiptFeedback}
            </p>
          )}
        </main>

        <div className="op-cta">
          {receipt ? (
            <>
              <Button icone="recu" onClick={onDownloadSuccessReceipt}>
                {t('receipt.download')}
              </Button>
              <Button variante="secondaire" onClick={() => void onShareSuccessReceipt()}>
                {t('receipt.share')}
              </Button>
            </>
          ) : (
            <Button icone="recu" onClick={() => navigate('/portal/recus')}>
              {t('pay.viewReceipt')}
            </Button>
          )}
          <Button variante="discret" onClick={goHome}>
            {t('pay.backHome')}
          </Button>
        </div>
      </div>
    );
  }

  if (payment.phase === 'error') {
    const code = payment.errorCode ?? 'GENERIC';
    const isDisabled = code === 'DISABLED';
    const isAlreadyPaid = code === 'ALREADY_PAID';
    const title = isDisabled
      ? t('pay.disabledTitle')
      : isAlreadyPaid
        ? t('pay.alreadyPaid')
        : t('pay.failedTitle');
    const text = isDisabled
      ? t('pay.disabledText')
      : isAlreadyPaid
        ? ''
        : code === 'AMOUNT_INVALID'
          ? t('pay.amountZero')
          : code === 'AMOUNT_TOO_HIGH'
            ? t('pay.amountTooHigh', { amount: formatMontant(remaining) })
            : t('pay.failedText');

    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="erreur" titre={title}>
            {text}
          </Message>
        </main>
        <div className="op-cta">
          {isDisabled || isAlreadyPaid ? (
            <Button onClick={goHome}>{t('pay.backHome')}</Button>
          ) : (
            <>
              <Button variante="secondaire" onClick={goHome}>
                {t('pay.backHome')}
              </Button>
              <Button onClick={handleRetry}>{t('pay.retry')}</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  if ((payment.phase === 'pending' && payment.installmentId === installmentId) || hasPendingPayment) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-start gap-4 px-4 pt-8">
          <Message ton="attente" titre={t('pay.pendingTitle')}>
            {t('pay.pendingText')}
          </Message>
          {remaining > 0 && (
            <Card className="grid gap-0.5">
              <span className="text-aide text-encre-douce">{t('receipt.amount')}</span>
              <span className="text-corps-fort tabular-nums text-encre">
                {formatMontant(payment.amountFcfa ?? remaining)}
              </span>
            </Card>
          )}
        </main>
        <div className="op-cta">
          <Button variante="secondaire" onClick={goHome}>
            {t('pay.backHome')}
          </Button>
          <Button icone="historique" onClick={() => void refreshPending()}>
            {t('home.refresh')}
          </Button>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="info" titre={t('pay.nothingTitle')}>
            {t('pay.nothingText')}
          </Message>
        </main>
        <div className="op-cta">
          <Button onClick={goHome}>{t('pay.backHome')}</Button>
        </div>
      </div>
    );
  }

  if (current.status === 'PAID') {
    const receiptNumber = selectedView.currentReceipt?.receiptNumber;
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="succes" titre={t('home.paidMessage')} />
        </main>
        <div className="op-cta">
          <Button variante="secondaire" onClick={goHome}>
            {t('pay.backHome')}
          </Button>
          <Button
            icone="recu"
            onClick={() => {
              if (receiptNumber) navigate(`/portal/recus/${encodeURIComponent(receiptNumber)}`);
              else navigate('/portal/recus');
            }}
          >
            {t('pay.viewReceipt')}
          </Button>
        </div>
      </div>
    );
  }

  if (!paymentsEnabled) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end px-4 pt-4">
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center gap-4 px-4 py-8">
          <Message ton="info" titre={t('pay.disabledTitle')}>
            {t('pay.disabledText')}
          </Message>
        </main>
        <div className="op-cta">
          <Button onClick={goHome}>{t('pay.backHome')}</Button>
        </div>
      </div>
    );
  }

  let fieldFeedback:
    | { aide: string }
    | { erreur: string }
    | { attente: string }
    | { succes: string };
  if (amount === null) {
    fieldFeedback = { aide: t('pay.amountExpected', { amount: formatMontant(remaining) }) };
  } else if (amount === 0) {
    fieldFeedback = { erreur: t('pay.amountZero') };
  } else if (amount > remaining) {
    fieldFeedback = {
      erreur: t('pay.amountTooHigh', { amount: formatMontant(remaining) }),
    };
  } else if (amount < remaining) {
    fieldFeedback = {
      attente: t('pay.amountPartial', { amount: formatMontant(remaining - amount) }),
    };
  } else {
    fieldFeedback = { succes: t('pay.amountReassurance') };
  }

  const half = Math.floor(remaining / 2);

  return (
    <div className="op-payment op-flow-shell flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-4">
        <button
          type="button"
          className="op-back"
          disabled={payment.phase === 'submitting'}
          onClick={handleBack}
        >
          <Icon nom="retour" className="size-5" />
          <span>{t('common.back')}</span>
        </button>
        <div className="op-mobile-only">
          <LanguagePill />
        </div>
      </header>

      <main className="grid content-start gap-5 px-4 pb-6 pt-4">
        <PortalSteps
          etapes={[t('pay.stepAmount'), t('pay.stepOperator'), t('pay.stepSummary')]}
          courante={displayStep}
        />

        {displayStep === 0 && (
          <section className="grid gap-4" aria-labelledby="op-pay-amount-title">
            <div className="grid gap-1">
              <h1 id="op-pay-amount-title" className="text-titre-1 text-primaire">
                {t('pay.amountTitle')}
              </h1>
              <p className="text-corps text-encre-douce">
                {month
                  ? t('pay.amountHelp', { month, amount: formatMontant(remaining) })
                  : t('pay.amountHelpGeneric', { amount: formatMontant(remaining) })}
              </p>
            </div>

            <div className="grid gap-3">
              <Field
                libelle={t('pay.amountLabel')}
                value={amount === null ? '' : formatNombre(amount)}
                onChange={(event) => {
                  const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                  setAmount(digits === '' ? null : Number(digits));
                }}
                placeholder="0"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                suffixe="F"
                champClassName="sp-champ-montant op-amount-input"
                {...fieldFeedback}
              />

              <div className="grid grid-cols-2 gap-3" role="group" aria-label={t('pay.quickLabel')}>
                <button
                  type="button"
                  className="op-quick-chip"
                  aria-pressed={amount === remaining}
                  onClick={() => setAmount(remaining)}
                >
                  {t('pay.quickAll')}
                </button>
                {half > 0 && (
                  <button
                    type="button"
                    className="op-quick-chip"
                    aria-pressed={amount !== null && amount < remaining}
                    onClick={() => setAmount(half)}
                  >
                    {t('pay.quickHalf')}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {displayStep === 1 && (
          <section className="grid gap-4" aria-labelledby="op-pay-operator-title">
            <div className="grid gap-1">
              <h1 id="op-pay-operator-title" className="text-titre-1 text-primaire">
                {t('pay.operatorTitle')}
              </h1>
              <p className="text-corps text-encre-douce">{t('pay.operatorHelp')}</p>
            </div>

            <div className="grid gap-3" role="radiogroup" aria-label={t('pay.operatorGroupLabel')}>
              {PROVIDER_IDS.map((id) => {
                const selected = provider === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`op-operator ${selected ? 'op-operator--selected' : ''}`}
                    onClick={() => setProvider(id)}
                  >
                    <ProviderLogo provider={id} />
                    <span className="grid min-w-0 flex-1 gap-0.5 text-left">
                      <span className="text-corps-fort text-primaire">{t(PROVIDER_NAME_KEYS[id])}</span>
                      <span className="text-aide text-encre-douce">{t(PROVIDER_NOTE_KEYS[id])}</span>
                    </span>
                    {selected ? (
                      <span className="op-operator-chosen">
                        <Icon nom="coche" className="size-4.5 shrink-0" />
                        <span>{t('operator.chosen')}</span>
                      </span>
                    ) : (
                      <span className="op-radio-dot" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <Field
              libelle={t('pay.phoneLabel')}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="77 123 45 67"
              value={formattedLocalPhone}
              onChange={(event) => {
                const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                setPhoneDigits(digits);
              }}
              erreur={phoneDigits.length > 0 && !phoneIsValid ? t('pay.phoneError') : undefined}
              succes={phoneIsValid ? t('pay.phoneReady') : undefined}
              aide={phoneDigits.length === 0 ? t('pay.phoneHelp') : undefined}
            />
          </section>
        )}

        {displayStep === 2 && provider !== null && amount !== null && (
          <section className="grid gap-4" aria-labelledby="op-pay-summary-title">
            <div className="grid gap-1">
              <h1 id="op-pay-summary-title" className="text-titre-1 text-primaire">
                {t('pay.summaryTitle')}
              </h1>
              <p className="text-aide text-encre-douce">
                {rentLabel} · {selectedView.space.code}
              </p>
            </div>

            <Card className="grid gap-3">
              <dl className="sp-recap">
                <div>
                  <dt>{rentLabel}</dt>
                  <dd className="tabular-nums">{formatMontant(amount)}</dd>
                </div>
                <div>
                  <dt>{t('pay.summaryFee', { operator: t(PROVIDER_NAME_KEYS[provider]) })}</dt>
                  <dd className="tabular-nums">{formatMontant(breakdown.feeFcfa)}</dd>
                </div>
                <div className="sp-recap-total">
                  <dt className="text-corps-fort text-encre">{t('pay.summaryTotal')}</dt>
                  <dd>{formatMontant(breakdown.totalFcfa)}</dd>
                </div>
              </dl>
            </Card>

            <Card className="flex items-center gap-3">
              <ProviderLogo provider={provider} />
              <div className="grid min-w-0 gap-0.5">
                <span className="text-mention text-encre-douce">{t('pay.summaryPayWith')}</span>
                <span className="text-corps-fort tabular-nums text-primaire">
                  {t(PROVIDER_NAME_KEYS[provider])} · {formattedLocalPhone}
                </span>
              </div>
            </Card>

            <Message ton="attente" titre={t('pay.summaryReassurance')} />
          </section>
        )}
      </main>

      <div className="op-cta">
        {displayStep === 0 && (
          <Button disabled={!amountIsValid} onClick={() => setStep(1)}>
            {t('pay.continue')}
          </Button>
        )}
        {displayStep === 1 && (
          <Button disabled={provider === null || !phoneIsValid} onClick={() => setStep(2)}>
            {t('pay.continue')}
          </Button>
        )}
        {displayStep === 2 && (
          <Button
            disabled={!amountIsValid || provider === null || !phoneIsValid}
            chargement={payment.phase === 'submitting'}
            texteChargement={t('pay.paying')}
            onClick={() => {
              if (provider !== null && amount !== null && phoneIsValid) {
                void pay({ amountFcfa: amount, provider, payerPhone: e164Phone });
              }
            }}
          >
            {t('pay.confirm', { amount: formatMontant(breakdown.totalFcfa) })}
          </Button>
        )}
      </div>
    </div>
  );
}
