import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { PROVIDER_NAME_KEYS } from '../domain/providers';
import { formatLongDate, periodMonthLabel } from '../domain/rent-view';
import { LanguagePill, PortalError, PortalLoading } from './PortalBits';

export function ReceiptsScreen({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const { loading, loadError, refresh, selectedView, receipts, intents, paymentsEnabled } = controller;

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const current = selectedView.current;
  const canPay = Boolean(
    paymentsEnabled && current && current.status !== 'PAID' && current.remainingFcfa > 0
  );

  function rentLabelFor(installmentId: string): string {
    const found = selectedView?.installments.find((view) => view.installment.id === installmentId);
    const month = found ? periodMonthLabel(found.installment.periodLabel) : null;
    return month ? t('home.rentOf', { month }) : t('home.rentFallback');
  }

  return (
    <div className="op-page flex flex-1 flex-col">
      <header className="px-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-titre-1 text-primaire">{t('receipts.title')}</h1>
            <p className="text-aide text-encre-douce">{selectedView.space.code}</p>
          </div>
          <div className="op-mobile-only">
            <LanguagePill />
          </div>
        </div>
      </header>

      <main className="op-cards-grid px-4 pb-6 pt-5">
        {receipts.length === 0 ? (
          <EmptyState
            icone="recu"
            titre={t('receipts.emptyTitle')}
            texte={t('receipts.emptyText')}
            action={
              canPay ? (
                <Button onClick={() => navigate('/portal/payer')}>{t('receipts.emptyPay')}</Button>
              ) : undefined
            }
          />
        ) : (
          receipts.map((receipt) => {
            const intent = intents.find((item) => item.id === receipt.paymentIntentId);
            const providerLabel = intent ? t(PROVIDER_NAME_KEYS[intent.provider]) : null;
            return (
              <Card key={receipt.id} as="article" className="grid gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-corps-fort text-primaire">
                      {rentLabelFor(receipt.installmentId)}
                    </p>
                    <p className="text-aide text-encre-douce">
                      {formatLongDate(new Date(receipt.issuedAt))}
                      {providerLabel ? ` · ${providerLabel}` : ''}
                    </p>
                  </div>
                  <Badge statut="paye">{t('status.paid')}</Badge>
                </div>

                <p className="text-titre-2 tabular-nums text-encre">
                  {formatMontant(receipt.amountPaidFcfa, 'FCFA')}
                </p>

                <div className="grid gap-0.5">
                  <span className="text-aide text-encre-douce">{t('receipt.number')}</span>
                  <span className="break-all text-aide font-semibold text-encre">
                    {receipt.receiptNumber}
                  </span>
                </div>

                <Button
                  variante="secondaire"
                  icone="recu"
                  onClick={() => navigate(`/portal/recus/${encodeURIComponent(receipt.receiptNumber)}`)}
                >
                  {t('receipts.view')}
                </Button>
              </Card>
            );
          })
        )}
      </main>
    </div>
  );
}
