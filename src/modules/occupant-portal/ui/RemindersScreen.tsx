import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, EmptyState, Icon, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { formatShortDate } from '../domain/rent-view';
import { LanguagePill, PortalError, PortalLoading, ReminderCard } from './PortalBits';

export function RemindersScreen({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const { loading, loadError, refresh, selectedView, reminders } = controller;

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const current = selectedView.current;

  return (
    <div className="op-page flex flex-1 flex-col">
      <header className="px-4 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="op-back" onClick={() => navigate('/portal/accueil')}>
            <Icon nom="retour" className="size-5" />
            <span>{t('common.back')}</span>
          </button>
          <div className="op-mobile-only">
            <LanguagePill />
          </div>
        </div>
        <div className="mt-2 min-w-0">
          <h1 className="text-titre-1 text-primaire">{t('reminders.title')}</h1>
          <p className="text-aide text-encre-douce">
            {t('reminders.subtitle', { space: selectedView.space.code })}
          </p>
        </div>
      </header>

      <main className="op-cards-grid px-4 pb-6 pt-5">
        {reminders.length === 0 ? (
          <>
            <EmptyState
              icone="rappel"
              titre={t('reminders.emptyTitle')}
              texte={t('reminders.emptyText')}
              action={
                <Button variante="secondaire" onClick={() => navigate('/portal/accueil')}>
                  {t('reminders.emptyAction')}
                </Button>
              }
            />
            {current && current.remainingFcfa > 0 && (
              <p className="text-aide text-encre-douce">
                {t('reminders.nextRent', {
                  amount: formatMontant(current.remainingFcfa),
                  date: formatShortDate(current.dueDate),
                })}
              </p>
            )}
          </>
        ) : (
          reminders.map((reminder) => (
            <ReminderCard
              key={reminder.id}
              reminder={reminder}
              onPay={() => navigate('/portal/payer')}
            />
          ))
        )}
      </main>
    </div>
  );
}
