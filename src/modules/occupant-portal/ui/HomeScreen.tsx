import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import type { MobileMoneyProvider, SupportedLocale } from '@core/contracts/domain-types';
import { switchAppLocale } from '@core/i18n';
import { formatMontant, initiales } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import type { RentStatus } from '../domain/rent-view';
import { firstName, formatShortDate, periodMonthLabel } from '../domain/rent-view';
import { NavSvgIcon } from './LiquidGlassNav';
import { PortalError, PortalLoading } from './PortalBits';

interface HomeScreenProps {
  controller: OccupantPortalController;
  tenantName: string;
  onOpenSpaceSheet: () => void;
}

const PROVIDER_LABELS: Record<MobileMoneyProvider, string> = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
  FREE_MONEY: 'Free Money',
};

function StatusIcon({ status }: { status: RentStatus }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (status === 'PAID') {
    return (
      <svg {...common}>
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    );
  }
  if (status === 'OVERDUE') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16.5v.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function StatusBadge({ status, label }: { status: RentStatus; label: string }) {
  const modifier =
    status === 'PAID'
      ? 'op-status-badge--paid'
      : status === 'OVERDUE'
        ? 'op-status-badge--overdue'
        : status === 'UPCOMING'
          ? 'op-status-badge--upcoming'
          : 'op-status-badge--pending';

  return (
    <span className={`op-status-badge ${modifier}`}>
      <StatusIcon status={status} />
      <span>{label}</span>
    </span>
  );
}

export function HomeScreen({ controller, tenantName, onOpenSpaceSheet }: HomeScreenProps) {
  const { t, i18n } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const {
    loading,
    loadError,
    refresh,
    occupant,
    selectedView,
    spaceViews,
    selectedLeaseId,
    selectSpace,
    reminders,
    receipts,
    intents,
    hasPendingPayment,
    refreshPending,
  } = controller;

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!occupant || !selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const locale: SupportedLocale = i18n.language === 'wo' ? 'wo' : 'fr';
  const toggleLanguage = () => switchAppLocale(locale === 'fr' ? 'wo' : 'fr');

  const current = selectedView.current;
  const month = current ? periodMonthLabel(current.installment.periodLabel) : null;
  const rentTitle = current
    ? month
      ? t('home.rentOf', { month })
      : t('home.rentFallback')
    : '';
  const dueText = current
    ? current.status === 'PAID'
      ? selectedView.currentReceipt
        ? t('home.paidOn', { date: formatShortDate(new Date(selectedView.currentReceipt.issuedAt)) })
        : t('home.paidNoDate')
      : current.status === 'DUE'
        ? t('home.payToday')
        : t('home.payBefore', { date: formatShortDate(current.dueDate) })
    : '';
  const shownAmount = current
    ? current.status === 'PAID'
      ? current.dueTotalFcfa
      : current.remainingFcfa
    : 0;

  const statusLabel = current
    ? current.status === 'PAID'
      ? t('status.paid')
      : current.status === 'OVERDUE'
        ? t('status.overdue')
        : current.status === 'UPCOMING'
          ? t('status.upcoming')
          : t('status.due')
    : '';

  const receiptNumber = selectedView.currentReceipt?.receiptNumber;
  const topReminder = reminders[0] ?? null;

  const reminderHeadline = topReminder
    ? topReminder.kind === 'overdue'
      ? t('reminders.overdueTitle')
      : topReminder.daysUntil <= 0
        ? t('reminders.upcomingToday')
        : t('home.reminderInDays', { count: topReminder.daysUntil })
    : t('home.reminderNoneTitle');

  const reminderWebSentence = topReminder
    ? topReminder.kind === 'overdue'
      ? t('reminders.overdueText')
      : t('home.reminderWebBody', { rent: rentTitle.toLowerCase() })
    : t('home.reminderNoneText');

  const recentPayments = receipts.slice(0, 2);
  const spaceDisplayOwner = tenantName || t('common.spaceFallback');

  const mobileActivityRows: Array<{
    id: string;
    title: string;
    subtitle: string;
    amount: number;
    paid: boolean;
  }> = [];

  if (current && current.status !== 'PAID') {
    const formattedDue = dueText ? dueText.charAt(0).toUpperCase() + dueText.slice(1) : '';
    mobileActivityRows.push({
      id: `due-${current.installment.id}`,
      title: rentTitle,
      subtitle: formattedDue,
      amount: shownAmount,
      paid: false,
    });
  }

  for (const receipt of receipts) {
    if (mobileActivityRows.length >= 3) break;
    const inst = selectedView.installments.find(
      (item) => item.installment.id === receipt.installmentId
    );
    const periodMonth = inst ? periodMonthLabel(inst.installment.periodLabel) : null;
    const title = periodMonth ? t('home.rentOf', { month: periodMonth }) : t('home.rentFallback');
    const paidLabel = t('home.paidOn', { date: formatShortDate(new Date(receipt.issuedAt)) });
    mobileActivityRows.push({
      id: receipt.id,
      title,
      subtitle: paidLabel.charAt(0).toUpperCase() + paidLabel.slice(1),
      amount: receipt.amountPaidFcfa,
      paid: true,
    });
  }

  function handlePrimaryAction() {
    if (hasPendingPayment) {
      void refreshPending();
      return;
    }
    if (current?.status === 'PAID') {
      if (receiptNumber) navigate(`/portal/recus/${encodeURIComponent(receiptNumber)}`);
      else navigate('/portal/recus');
      return;
    }
    navigate('/portal/payer');
  }

  const primaryLabel = hasPendingPayment
    ? t('home.refresh')
    : current?.status === 'PAID'
      ? t('home.viewReceipt')
      : t('home.pay');

  return (
    <div className="op-home-container">
      {/* ==================== VERSION MOBILE (< 1024 px) ==================== */}
      <div className="op-home-mobile-only">
        <header className="op-v2-topbar">
          <Link
            to="/"
            aria-label="SamaPlace - accueil"
            className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaire"
          >
            <svg
              className="op-v2-logo"
              viewBox="0 0 265 72"
              width="132"
              height="36"
              role="img"
              aria-label="SamaPlace"
            >
              <g transform="translate(4 4)">
                <path
                  d="M11 29 32 11.5 53 29v21a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z"
                  fill="#0B3D91"
                  stroke="#0B3D91"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <path
                  d="m22.5 36.5 6.5 6.5 13.5-14"
                  fill="none"
                  stroke="#7FE7D6"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <text
                x="76"
                y="47"
                fill="#0B3D91"
                fontSize="33"
                fontWeight="800"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="-0.5"
              >
                SamaPlace
              </text>
            </svg>
          </Link>

          <div className="op-v2-topbar-actions">
            <button
              type="button"
              className="op-v2-lang-pill"
              onClick={toggleLanguage}
              aria-label={t('lang.label')}
            >
              FR · Wolof
            </button>
            <button
              type="button"
              className="op-v2-avatar-btn"
              onClick={onOpenSpaceSheet}
              aria-label={t('home.profileAria')}
            >
              {initiales(occupant.fullName)}
            </button>
          </div>
        </header>

        <h1 className="op-v2-greeting">
          {t('home.greeting')} {firstName(occupant.fullName)}
        </h1>

        <button
          type="button"
          className="op-v2-space-pill"
          onClick={onOpenSpaceSheet}
          aria-haspopup="dialog"
        >
          <span className="op-v2-space-pill-text">
            <span className="op-v2-space-prefix">{t('home.mySpaceLabel')}</span>
            <span className="op-v2-space-name">
              {selectedView.space.code} · {spaceDisplayOwner}
            </span>
          </span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0B3D91"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {current ? (
          <div className="op-v2-hero-wrap">
            <div className="op-v2-hero-mint-band" aria-hidden="true" />
            <section className="op-v2-hero-card" aria-labelledby="op-v2-rent-title">
              <div className="op-v2-hero-top">
                <h2 id="op-v2-rent-title" className="op-v2-hero-period">
                  {rentTitle}
                </h2>
                <StatusBadge status={current.status} label={statusLabel} />
              </div>
              <p className="op-v2-hero-amount">{formatMontant(shownAmount)}</p>
              <p className="op-v2-hero-due">{dueText}</p>
            </section>

            <button
              type="button"
              className="op-v2-hero-pill-btn"
              onClick={handlePrimaryAction}
            >
              <span className="op-v2-hero-pill-circle" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </span>
              <span>{primaryLabel}</span>
            </button>
          </div>
        ) : (
          <section className="op-white-card mt-6">
            <p className="op-local-name">{t('home.noRentTitle')}</p>
            <p className="op-local-meta">{t('home.noRentText')}</p>
          </section>
        )}

        <div className="op-v2-tiles" role="group" aria-label={t('nav.ariaLabel')}>
          <button type="button" className="op-v2-tile" onClick={() => navigate('/portal/payer')}>
            <span className="op-v2-tile-circle op-v2-tile-circle--primary" aria-hidden="true">
              <NavSvgIcon id="payer" size={24} />
            </span>
            <span>{t('nav.pay')}</span>
          </button>

          <button type="button" className="op-v2-tile" onClick={() => navigate('/portal/rappels')}>
            <span className="op-v2-tile-circle op-v2-tile-circle--mint" aria-hidden="true">
              <NavSvgIcon id="rappels" size={24} />
            </span>
            <span>{t('home.remindersTitle')}</span>
          </button>

          <button type="button" className="op-v2-tile" onClick={onOpenSpaceSheet}>
            <span className="op-v2-tile-circle op-v2-tile-circle--sky" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s-6-5.5-6-10.5a6 6 0 1 1 12 0C18 15.5 12 21 12 21z" />
                <circle cx="12" cy="10.5" r="2.2" />
              </svg>
            </span>
            <span>{t('home.tileSpaces')}</span>
          </button>

          <button type="button" className="op-v2-tile" onClick={() => navigate('/portal/signaler')}>
            <span className="op-v2-tile-circle op-v2-tile-circle--sky" aria-hidden="true">
              <NavSvgIcon id="signaler" size={24} />
            </span>
            <span>{t('nav.report')}</span>
          </button>
        </div>

        <section aria-labelledby="op-v2-activity-title">
          <div className="op-v2-activity-head">
            <h2 id="op-v2-activity-title" className="op-v2-activity-title">
              {t('home.activityTitle')}
            </h2>
            <button
              type="button"
              className="op-v2-see-all"
              onClick={() => navigate('/portal/recus')}
            >
              {t('home.activitySeeAll')}
            </button>
          </div>

          {mobileActivityRows.length === 0 ? (
            <p className="op-local-meta">{t('home.recentPaymentsEmpty')}</p>
          ) : (
            <div className="op-v2-activity-list">
              {mobileActivityRows.map((row) => (
                <div key={row.id} className="op-v2-activity-row">
                  <span
                    className={`op-v2-activity-icon ${
                      row.paid ? 'op-v2-activity-icon--paid' : 'op-v2-activity-icon--pending'
                    }`}
                    aria-hidden="true"
                  >
                    <StatusIcon status={row.paid ? 'PAID' : 'DUE'} />
                  </span>
                  <div className="op-v2-activity-copy">
                    <p className="op-v2-activity-name">{row.title}</p>
                    <p className="op-v2-activity-sub">{row.subtitle}</p>
                  </div>
                  <span
                    className={`op-v2-amount-pill ${
                      row.paid ? 'op-v2-amount-pill--paid' : 'op-v2-amount-pill--pending'
                    }`}
                  >
                    {formatMontant(row.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ==================== VERSION WEB (>= 1024 px) ==================== */}
      <div className="op-home-web-only">
        <header className="op-web-header">
          <div className="min-w-0">
            <p className="op-web-greeting">{t('home.greeting')}</p>
            <h1 className="op-web-name">{occupant.fullName}</h1>
          </div>
          <button
            type="button"
            className="op-btn-secondary op-web-reminders-btn"
            onClick={() => navigate('/portal/rappels')}
          >
            <NavSvgIcon id="rappels" size={24} />
            <span>{t('home.remindersTitle')}</span>
          </button>
        </header>

        <div className="op-web-grid">
          <div className="op-web-left">
            {current ? (
              <section className="op-hero-card" aria-labelledby="op-web-rent-title">
                <div className="min-w-0">
                  <div className="op-hero-top">
                    <h2 id="op-web-rent-title" className="op-hero-period">
                      {rentTitle}
                    </h2>
                    <StatusBadge status={current.status} label={statusLabel} />
                  </div>
                  <p className="op-hero-amount">{formatMontant(shownAmount)}</p>
                  <p className="op-hero-due">{dueText}</p>
                  {!hasPendingPayment && current.status === 'PAID' && (
                    <p className="mt-2 text-base font-semibold text-[#7FE7D6]">
                      {t('home.paidMessage')}
                    </p>
                  )}
                </div>
                <button type="button" className="op-btn-white" onClick={handlePrimaryAction}>
                  {primaryLabel}
                </button>
              </section>
            ) : (
              <section className="op-white-card">
                <p className="op-local-name">{t('home.noRentTitle')}</p>
                <p className="op-local-meta">{t('home.noRentText')}</p>
              </section>
            )}

            <div className="op-web-subgrid">
              <section className="op-white-card" aria-labelledby="op-web-reminders-title">
                <h2 id="op-web-reminders-title" className="op-card-title">
                  {t('home.remindersTitle')}
                </h2>
                <div className="op-web-reminder-box">
                  <span className="shrink-0 text-[#0B3D91]" aria-hidden="true">
                    <NavSvgIcon id="rappels" size={24} />
                  </span>
                  <div className="min-w-0">
                    <p className="op-web-reminder-when">{reminderHeadline}</p>
                    <p className="op-web-reminder-body">{reminderWebSentence}</p>
                  </div>
                </div>
                <p className="op-web-reminder-note">{t('home.remindersStopNote')}</p>
              </section>

              <section className="op-white-card" aria-labelledby="op-web-payments-title">
                <h2 id="op-web-payments-title" className="op-card-title">
                  {t('home.recentPaymentsTitle')}
                </h2>
                {recentPayments.length === 0 ? (
                  <p className="op-problem-text">{t('home.recentPaymentsEmpty')}</p>
                ) : (
                  <div className="op-payments-list">
                    {recentPayments.map((receipt) => {
                      const inst = selectedView.installments.find(
                        (item) => item.installment.id === receipt.installmentId
                      );
                      const periodMonth = inst
                        ? periodMonthLabel(inst.installment.periodLabel)
                        : null;
                      const periodTitle = periodMonth
                        ? periodMonth.charAt(0).toUpperCase() + periodMonth.slice(1)
                        : receipt.receiptNumber;
                      const intent = intents.find((item) => item.id === receipt.paymentIntentId);
                      const providerName = intent ? PROVIDER_LABELS[intent.provider] : 'Mobile Money';

                      return (
                        <div key={receipt.id} className="op-payment-row">
                          <div className="min-w-0">
                            <p className="op-payment-period">{periodTitle}</p>
                            <p className="op-payment-meta">
                              {formatShortDate(new Date(receipt.issuedAt))} · {providerName}
                            </p>
                          </div>
                          <div className="op-payment-right">
                            <span className="op-payment-amount">
                              {formatMontant(receipt.amountPaidFcfa)}
                            </span>
                            <StatusBadge status="PAID" label={t('status.paid')} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>

          <aside className="op-web-right">
            <section className="op-white-card" aria-labelledby="op-web-local-title">
              <p id="op-web-local-title" className="op-local-kicker">
                {t('home.mySpace')}
              </p>
              <div className="op-local-row">
                <p className="op-local-name">{selectedView.space.code}</p>
                <p className="op-local-amount">{formatMontant(selectedView.space.monthlyRentFcfa)}</p>
              </div>
              <p className="op-local-meta">{t('home.monthlyRent')}</p>
            </section>

            <section className="op-white-card" aria-labelledby="op-web-spaces-title">
              <h2 id="op-web-spaces-title" className="op-card-title">
                {t('home.spaceSheetTitle')}
              </h2>
              <div className="op-spaces-stack">
                {spaceViews.map((view) => {
                  const isActive = view.lease.id === selectedLeaseId;
                  const cityLabel = view.site?.city ?? '';
                  return (
                    <button
                      key={view.lease.id}
                      type="button"
                      className={`op-space-item ${isActive ? 'op-space-item--active' : ''}`}
                      onClick={() => selectSpace(view.lease.id)}
                    >
                      <span className="min-w-0">
                        <span className="op-space-item-name">{view.space.code}</span>
                        <span className="op-space-item-meta">
                          {spaceDisplayOwner}
                          {cityLabel ? ` · ${cityLabel}` : ''}
                        </span>
                      </span>
                      {isActive && (
                        <span className="op-status-badge op-status-badge--paid">
                          <StatusIcon status="PAID" />
                          <span>{t('home.activeSpaceBadge')}</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="op-btn-secondary w-full"
                onClick={() => navigate('/portal/rejoindre')}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>{t('home.addWithCode')}</span>
              </button>
            </section>

            <section className="op-white-card" aria-labelledby="op-web-problem-title">
              <h2 id="op-web-problem-title" className="op-card-title">
                {t('home.problemTitle')}
              </h2>
              <p className="op-problem-text">{t('home.problemText')}</p>
              <button
                type="button"
                className="op-btn-secondary w-full"
                onClick={() => navigate('/portal/signaler')}
              >
                <NavSvgIcon id="signaler" size={24} />
                <span>{t('nav.report')}</span>
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
