import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Card, Icon, Message, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { formatShortDate, periodMonthLabel } from '../domain/rent-view';
import { LanguagePill, PortalError, PortalLoading, RentStatusBadge } from './PortalBits';

interface HomeScreenProps {
  controller: OccupantPortalController;
  tenantName: string;
  onOpenSpaceSheet: () => void;
  onLogout: () => void | Promise<void>;
}

export function HomeScreen({ controller, tenantName, onOpenSpaceSheet, onLogout }: HomeScreenProps) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const {
    loading,
    loadError,
    refresh,
    occupant,
    selectedView,
    reminders,
    hasPendingPayment,
    refreshPending,
  } = controller;

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!occupant || !selectedView) return <Navigate to="/portal/rejoindre" replace />;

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
  const receiptNumber = selectedView.currentReceipt?.receiptNumber;
  const topReminder = reminders[0] ?? null;

  const reminderMessage = topReminder
    ? topReminder.kind === 'overdue'
      ? `${t('reminders.overdueTitle')}. ${t('reminders.overdueText')}`
      : topReminder.daysUntil <= 0
        ? t('reminders.upcomingToday')
        : t('reminders.upcoming', { count: topReminder.daysUntil })
    : '';

  function goToReceipt() {
    if (receiptNumber) navigate(`/portal/recus/${encodeURIComponent(receiptNumber)}`);
    else navigate('/portal/recus');
  }

  return (
    <div className="op-page flex flex-1 flex-col">
      <header className="op-page-header px-4 pt-5">
        <div className="op-mobile-toolbar">
          <button
            type="button"
            className="op-space-pill min-w-0 flex-1"
            onClick={onOpenSpaceSheet}
            aria-haspopup="dialog"
          >
            <span className="grid min-w-0 flex-1 gap-0.5 text-left">
              <span className="text-mention text-encre-douce">{t('home.mySpaceLabel')}</span>
              <span className="op-space-pill-text text-primaire">
                {selectedView.space.code} · {tenantName || t('common.spaceFallback')}
              </span>
            </span>
            <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <LanguagePill />
        </div>

        <div className="op-home-greeting flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-corps text-encre-douce">{t('home.greeting')}</p>
            <h1 className="mt-0.5 text-titre-1 text-primaire">{occupant.fullName}</h1>
          </div>
        </div>
      </header>

      <main className="op-home-grid px-4 pb-6 pt-4">
        <div className="op-home-primary grid content-start gap-4">
          {current ? (
            <>
              <section className="op-rent-card op-apparition" aria-labelledby="op-rent-title">
                <div className="flex items-start justify-between gap-3">
                  <h2 id="op-rent-title" className="text-corps-fort text-ciel-50">
                    {rentTitle}
                  </h2>
                  <RentStatusBadge status={current.status} />
                </div>
                <p className="mt-3 text-montant tabular-nums text-sur-primaire">
                  {formatMontant(shownAmount)}
                </p>
                <p className="mt-1.5 text-corps text-ciel-100">{dueText}</p>
              </section>

              <div className="grid gap-3">
                {hasPendingPayment && (
                  <Message ton="attente" titre={t('home.pendingTitle')}>
                    {t('home.pendingText')}
                  </Message>
                )}

                {hasPendingPayment ? (
                  <Button icone="historique" onClick={() => void refreshPending()}>
                    {t('home.refresh')}
                  </Button>
                ) : current.status === 'PAID' ? (
                  <Button icone="recu" onClick={goToReceipt}>
                    {t('home.viewReceipt')}
                  </Button>
                ) : (
                  <Button icone="payer" onClick={() => navigate('/portal/payer')}>
                    {t('home.pay')}
                  </Button>
                )}

                {!hasPendingPayment && current.status === 'PAID' && (
                  <Message ton="succes" titre={t('home.paidMessage')} />
                )}
              </div>
            </>
          ) : (
            <Card className="grid gap-1">
              <p className="text-corps-fort text-encre">{t('home.noRentTitle')}</p>
              <p className="text-corps text-encre-douce">{t('home.noRentText')}</p>
            </Card>
          )}

          {topReminder ? (
            <section
              className={`op-home-reminder ${
                topReminder.kind === 'overdue'
                  ? 'op-home-reminder--overdue'
                  : 'op-home-reminder--upcoming'
              }`}
              aria-label={t('home.remindersTitle')}
            >
              <div className="flex items-start gap-3">
                <Icon nom="rappel" className="mt-0.5 size-6 shrink-0" />
                <div className="grid min-w-0 flex-1 gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      className="op-home-reminder-tab"
                      onClick={() => navigate('/portal/rappels')}
                    >
                      <span>{t('home.remindersTitle')}</span>
                      <span className="op-home-reminder-badge">{reminders.length}</span>
                    </button>
                    <Button
                      variante="secondaire"
                      taille="compact"
                      icone="payer"
                      onClick={() => navigate('/portal/payer')}
                    >
                      {t('reminders.pay')}
                    </Button>
                  </div>
                  <p className="text-corps text-inherit">{reminderMessage}</p>
                </div>
              </div>
            </section>
          ) : (
            <button
              type="button"
              className="op-reminders-link"
              onClick={() => navigate('/portal/rappels')}
            >
              <span className="inline-flex items-center gap-2.5 text-corps-fort text-primaire">
                <Icon nom="rappel" className="size-5.5 shrink-0" />
                <span>{t('home.remindersTitle')}</span>
              </span>
              <span className="text-aide text-encre-douce">{t('home.remindersEmptyPill')}</span>
            </button>
          )}
        </div>

        <div className="op-home-secondary grid content-start gap-4">
          <Card as="section" className="grid gap-2">
            <div className="flex items-start justify-between gap-3">
              <div className="grid min-w-0 gap-0.5">
                <span className="text-mention text-encre-douce">{t('home.mySpace')}</span>
                <h2 className="text-titre-3 text-primaire">
                  {selectedView.space.code}
                  <span className="font-normal text-encre-douce"> · {selectedView.space.category}</span>
                </h2>
              </div>
              <span className="shrink-0 text-montant-liste tabular-nums text-encre">
                {formatMontant(selectedView.space.monthlyRentFcfa)}
              </span>
            </div>
            {selectedView.site || selectedView.zone ? (
              <div className="grid gap-0.5 text-aide text-encre-douce">
                {selectedView.site && (
                  <p>
                    {selectedView.site.name} · {selectedView.site.city}
                  </p>
                )}
                {selectedView.zone && <p>{selectedView.zone.name}</p>}
              </div>
            ) : (
              <p className="text-aide text-encre-douce">{t('common.addressUnknown')}</p>
            )}
            <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-bordure pt-2.5">
              <span className="text-aide text-encre-douce">{t('home.monthlyRent')}</span>
              <span className="text-corps-fort tabular-nums text-encre">
                {formatMontant(selectedView.space.monthlyRentFcfa)}
              </span>
            </div>
          </Card>

          <p className="px-1 text-[1rem] leading-6 text-encre-douce">{t('home.privacy')}</p>

          <div className="op-mobile-only">
            <button type="button" className="op-logout" onClick={() => void onLogout()}>
              {t('home.logout')}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
