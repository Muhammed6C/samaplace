import { Fragment, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { MobileMoneyProvider } from '@core/contracts/domain-types';
import { Icon, formatMontant, formatNombre } from '@shared/design-system';
import { PROVIDER_IDS, PROVIDER_NAME_KEYS } from '../domain/providers';
import type { PaymentBreakdown } from '../domain/rent-view';
import { AnimatedAmount } from './liquid-motion';
import { ProviderLogo } from './PortalBits';
import './payment-web.css';

type PaymentStep = 0 | 1 | 2;

interface PaymentWebProps {
  step: PaymentStep;
  amount: number | null;
  remaining: number;
  month: string | null;
  rentLabel: string;
  provider: MobileMoneyProvider | null;
  formattedLocalPhone: string;
  phoneIsValid: boolean;
  amountIsValid: boolean;
  breakdown: PaymentBreakdown;
  busy: boolean;
  sectionRef: RefObject<HTMLElement>;
  paySlotRef: RefObject<HTMLDivElement>;
  operatorGroupRef: RefObject<HTMLDivElement>;
  operatorCursorRef: RefObject<HTMLSpanElement>;
  onAmountChange: (amount: number | null) => void;
  onProviderChange: (provider: MobileMoneyProvider) => void;
  onPhoneChange: (digits: string) => void;
  onContinue: () => void;
  onEditAmount: () => void;
  onPay: () => void;
  onBackHome: () => void;
}

const STEP_KEYS = ['pay.stepAmount', 'pay.stepOperator', 'pay.stepSummary'] as const;
const STEP_TITLE_IDS = [
  'op-pay-amount-title',
  'op-pay-operator-title',
  'op-pay-summary-title',
] as const;

function WebSteps({ current }: { current: PaymentStep }) {
  const { t } = useTranslation('occupant-portal');

  return (
    <ol className="op-pay-web-rail" aria-label={t('pay.stepsAria')}>
      {STEP_KEYS.map((key, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'upcoming';
        return (
          <Fragment key={key}>
            {index > 0 && (
              <li className="op-pay-web-rail-line" aria-hidden="true">
                <span key={`line-${index}-${current}`} className="op-pay-web-rail-line-fill" />
              </li>
            )}
            <li
              className={`op-pay-web-rail-item op-pay-web-rail-item--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span
                key={`dot-${index}-${current}`}
                className={`op-pay-web-rail-dot op-pay-web-rail-dot--${state}`}
              >
                {state === 'done' ? (
                  <svg className="op-pay-web-rail-check" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span className="op-pay-web-rail-label">{t(key)}</span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

export function PaymentWeb({
  step,
  amount,
  remaining,
  month,
  rentLabel,
  provider,
  formattedLocalPhone,
  phoneIsValid,
  amountIsValid,
  breakdown,
  busy,
  sectionRef,
  paySlotRef,
  operatorGroupRef,
  operatorCursorRef,
  onAmountChange,
  onProviderChange,
  onPhoneChange,
  onContinue,
  onEditAmount,
  onPay,
  onBackHome,
}: PaymentWebProps) {
  const { t } = useTranslation('occupant-portal');
  const providerName = t(PROVIDER_NAME_KEYS[provider ?? 'WAVE']);
  const half = Math.floor(remaining / 2);
  const quickAllActive = amount === remaining;
  const quickPartActive = half > 0 && amount !== null && amount < remaining;
  const quickIndex = quickAllActive ? 0 : quickPartActive ? 1 : null;
  const titleId = STEP_TITLE_IDS[step];

  return (
    <div className="op-pay-web">
      <button type="button" className="op-pay-web-back" onClick={onBackHome}>
        <Icon nom="retour" className="op-pay-web-back-icon" />
        <span>{t('pay.backHome')}</span>
      </button>

      <h1 className="op-pay-web-title">{t('pay.pageTitle')}</h1>
      <p className="op-pay-web-step">{t('pay.stepOf', { current: step + 1, total: 3 })}</p>

      <WebSteps current={step} />

      <div className="op-pay-web-grid">
        <section className="op-pay-web-card op-pay-web-form" aria-labelledby={titleId}>
          <section
            key={step}
            ref={sectionRef}
            className="op-pay-web-step"
            aria-labelledby={titleId}
          >
            {step === 0 && (
              <>
                <div className="op-pay-web-heading" data-stagger>
                  <h2 id="op-pay-amount-title" tabIndex={-1} className="op-pay-web-form-title">
                    {t('pay.amountTitle')}
                  </h2>
                  <p className="op-pay-web-amount-help">
                    {month
                      ? t('pay.amountHelpShort', {
                          month,
                          amount: formatMontant(remaining),
                        })
                      : t('pay.amountHelpShortGeneric', { amount: formatMontant(remaining) })}
                  </p>
                </div>

                <div className="op-pay-web-amount-block" data-stagger>
                  <label className="sr-only" htmlFor="op-pay-web-amount">
                    {t('pay.amountLabel')}
                  </label>
                  <div className="op-pay-web-amount">
                    <input
                      id="op-pay-web-amount"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={amount === null ? '' : formatNombre(amount)}
                      placeholder="0"
                      onChange={(event) => {
                        const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                        onAmountChange(digits === '' ? null : Number(digits));
                      }}
                      aria-describedby="op-pay-web-amount-help"
                    />
                    <span className="op-pay-web-amount-unit">F</span>
                  </div>
                  <p id="op-pay-web-amount-help" className="op-pay-web-help">
                    {t('pay.amountReassurance')}
                  </p>
                </div>

                <div
                  className={`op-pay-web-quick op-quick-chips${
                    half > 0 ? '' : ' op-pay-web-quick--single'
                  }`}
                  role="group"
                  aria-label={t('pay.quickLabel')}
                  data-stagger
                >
                  {quickIndex !== null && (
                    <span
                      className="op-quick-indicator"
                      data-pos={quickIndex === 1 ? '1' : '0'}
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    className="op-quick-chip"
                    aria-pressed={quickAllActive}
                    onClick={() => onAmountChange(remaining)}
                  >
                    {t('pay.quickAll')}
                  </button>
                  {half > 0 && (
                    <button
                      type="button"
                      className="op-quick-chip"
                      aria-pressed={quickPartActive}
                      onClick={() => onAmountChange(half)}
                    >
                      {t('pay.quickHalf')}
                    </button>
                  )}
                </div>

                <div className="op-pay-web-actions op-pay-web-actions--end" data-stagger>
                  <button
                    type="button"
                    className="op-pay-web-btn op-pay-web-btn--primary"
                    disabled={!amountIsValid}
                    onClick={onContinue}
                  >
                    {t('pay.continue')}
                  </button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="op-pay-web-heading" data-stagger>
                  <h2 id="op-pay-operator-title" tabIndex={-1} className="op-pay-web-form-title">
                    {t('pay.operatorTitle')}
                  </h2>
                </div>

                <div
                  ref={operatorGroupRef}
                  className="op-pay-web-ops"
                  role="radiogroup"
                  aria-label={t('pay.operatorGroupLabel')}
                  data-stagger
                >
                  <span
                    ref={operatorCursorRef}
                    className="op-operator-cursor"
                    aria-hidden="true"
                  />
                  {PROVIDER_IDS.map((id) => {
                    const selected = provider === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`op-web-op${selected ? ' op-web-op--selected' : ''}`}
                        onClick={() => onProviderChange(id)}
                      >
                        <ProviderLogo provider={id} />
                        <span className="op-web-op-name">{t(PROVIDER_NAME_KEYS[id])}</span>
                        {selected && (
                          <span className="op-web-op-chosen">
                            <Icon nom="coche" className="op-web-op-chosen-icon" />
                            <span>{t('operator.chosen')}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="op-pay-web-phone-block" data-stagger>
                  <label className="op-pay-web-field-label" htmlFor="op-pay-web-phone">
                    {t('pay.phoneLabel')}
                  </label>
                  <div className="op-pay-web-phone">
                    <input
                      id="op-pay-web-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      value={formattedLocalPhone}
                      placeholder="77 123 45 67"
                      aria-invalid={phoneDigitsInvalid(formattedLocalPhone, phoneIsValid)}
                      aria-describedby="op-pay-web-phone-help"
                      onChange={(event) => {
                        const digits = event.currentTarget.value.replace(/\D/g, '').slice(0, 9);
                        onPhoneChange(digits);
                      }}
                    />
                  </div>
                  <p id="op-pay-web-phone-help" className="op-pay-web-help">
                    {t('pay.phoneFeeHelp')}
                  </p>
                </div>

                <div className="op-pay-web-actions" data-stagger>
                  <button
                    type="button"
                    className="op-pay-web-btn op-pay-web-btn--secondary"
                    onClick={onEditAmount}
                  >
                    {t('pay.editAmount')}
                  </button>
                  <button
                    type="button"
                    className="op-pay-web-btn op-pay-web-btn--primary"
                    disabled={provider === null || !phoneIsValid}
                    onClick={onContinue}
                  >
                    {t('pay.continue')}
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="op-pay-web-heading" data-stagger>
                  <h2 id="op-pay-summary-title" tabIndex={-1} className="op-pay-web-form-title">
                    {t('pay.summaryTitle')}
                  </h2>
                </div>

                <div className="op-pay-web-paywith" data-stagger>
                  <ProviderLogo provider={provider ?? 'WAVE'} size="summary" />
                  <div className="op-pay-web-paywith-copy">
                    <span className="op-pay-web-paywith-label">{t('pay.summaryPayWith')}</span>
                    <span className="op-pay-web-paywith-value">
                      {providerName} · {formattedLocalPhone}
                    </span>
                  </div>
                </div>

                <div className="op-pay-web-actions op-pay-web-actions--end" data-stagger>
                  <div ref={paySlotRef} className="op-pay-web-pay-slot">
                    <button
                      type="button"
                      className={`op-pay-web-btn op-pay-web-btn--primary op-pay-web-pay${
                        busy ? ' op-pay-button--busy' : ''
                      }`}
                      disabled={!amountIsValid || provider === null || !phoneIsValid || busy}
                      aria-busy={busy || undefined}
                      aria-label={t('pay.confirm', { amount: formatMontant(breakdown.totalFcfa) })}
                      onClick={onPay}
                    >
                      {busy ? (
                        <span className="sp-roue" aria-hidden="true" />
                      ) : (
                        <span>{t('pay.confirm', { amount: formatMontant(breakdown.totalFcfa) })}</span>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </section>

        <aside className="op-pay-web-card op-pay-web-summary" aria-labelledby="op-pay-web-summary-title">
          <h2 id="op-pay-web-summary-title" className="op-pay-web-summary-title">
            {t('pay.summaryTitle')}
          </h2>
          <dl className="op-pay-web-recap">
            <div className="op-pay-web-recap-row">
              <dt>{rentLabel}</dt>
              <dd>{formatMontant(amount ?? 0)}</dd>
            </div>
            <div className="op-pay-web-recap-row">
              <dt>{t('pay.feeLine', { operator: providerName })}</dt>
              <dd>{formatMontant(breakdown.feeFcfa)}</dd>
            </div>
            <div className="op-pay-web-total">
              <dt>{t('pay.summaryTotal')}</dt>
              <dd>
                <AnimatedAmount
                  from={amount ?? 0}
                  to={breakdown.totalFcfa}
                  format={formatMontant}
                />
              </dd>
            </div>
          </dl>
          <div className="op-pay-web-amber">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>{t('pay.summaryReassurance')}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function phoneDigitsInvalid(formattedPhone: string, isValid: boolean): boolean | undefined {
  return formattedPhone.replace(/\D/g, '').length > 0 && !isValid ? true : undefined;
}
