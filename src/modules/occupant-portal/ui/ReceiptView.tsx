import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Icon, Spinner, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { PROVIDER_NAME_KEYS } from '../domain/providers';
import { formatLongDate, periodMonthLabel } from '../domain/rent-view';
import { LanguagePill, PortalError, PortalLoading, useReceiptQrCode } from './PortalBits';
import { downloadReceiptHtml, shareReceipt } from './receipt-export';
import './receipt-view.css';

export function ReceiptView({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const params = useParams();
  const receiptNumber = params.receiptNumber ?? '';
  const { loading, loadError, refresh, selectedView, receipts, payment, intents } = controller;
  const [feedback, setFeedback] = useState<string | null>(null);

  const receipt =
    receipts.find((item) => item.receiptNumber === receiptNumber) ??
    (payment.receipt?.receiptNumber === receiptNumber ? payment.receipt : null);

  const { verifyUrl, qrDataUrl, qrFailed } = useReceiptQrCode(receipt?.receiptNumber);

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  if (!receipt) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 pt-4">
          <button type="button" className="op-back" onClick={() => navigate('/portal/recus')}>
            <Icon nom="retour" className="size-5" />
            <span>{t('common.back')}</span>
          </button>
          <LanguagePill />
        </header>
        <main className="grid flex-1 content-center px-4 pb-8">
          <EmptyState
            icone="recu"
            titre={t('receipt.notFoundTitle')}
            texte={t('receipt.notFoundText')}
            action={
              <Button onClick={() => navigate('/portal/recus')}>{t('receipt.notFoundAction')}</Button>
            }
          />
        </main>
      </div>
    );
  }

  const installmentView = selectedView.installments.find(
    (view) => view.installment.id === receipt.installmentId
  );
  const month = installmentView ? periodMonthLabel(installmentView.installment.periodLabel) : null;
  const periodText = month
    ? t('receipt.docPeriod', { month })
    : installmentView?.installment.periodLabel ?? t('home.rentFallback');
  const intent = intents.find((item) => item.id === receipt.paymentIntentId);
  const providerText = intent ? t(PROVIDER_NAME_KEYS[intent.provider]) : '—';
  const dateText = formatLongDate(new Date(receipt.issuedAt));
  const amountText = formatMontant(receipt.amountPaidFcfa, 'FCFA');
  const feeText = formatMontant(receipt.feeFcfa, 'FCFA');
  const currentReceipt = receipt;

  function handleDownload() {
    if (!selectedView) return;
    const ok = downloadReceiptHtml({
      receipt: currentReceipt,
      installments: selectedView.installments,
      intents,
      qrDataUrl,
      verifyUrl,
      t,
    });
    setFeedback(ok ? t('receipt.downloaded') : t('receipt.downloadError'));
  }

  async function handleShare() {
    const result = await shareReceipt({ receipt: currentReceipt, verifyUrl, t });
    if (result === 'shared') setFeedback(t('receipt.shared'));
    else if (result === 'copied') setFeedback(t('receipt.copied'));
    else if (result === 'fallback') {
      setFeedback(t('receipt.copyFallback', { number: currentReceipt.receiptNumber }));
    } else if (result === 'error') {
      setFeedback(t('receipt.shareError'));
    }
  }

  return (
    <div className="op-receipt-view">
      <header className="op-receipt-view-header">
        <button type="button" className="op-back" onClick={() => navigate('/portal/recus')}>
          <Icon nom="retour" className="size-5" />
          <span>{t('common.back')}</span>
        </button>
        <div className="op-mobile-only">
          <LanguagePill />
        </div>
      </header>

      <main className="op-receipt-view-grid">
        <Card as="article" className="op-receipt-view-card">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-titre-2 text-primaire">{t('receipt.title')}</h1>
            <Badge statut="paye">{t('status.paid')}</Badge>
          </div>

          <div className="op-receipt-view-number">
            <span className="text-aide text-encre-douce">{t('receipt.number')}</span>
            <span className="break-all text-corps-fort text-encre">
              {currentReceipt.receiptNumber}
            </span>
          </div>

          <div className="op-receipt-view-amount">
            <span className="text-aide text-encre-douce">{t('receipt.amount')}</span>
            <span className="text-titre-1 tabular-nums text-primaire">{amountText}</span>
          </div>

          <dl className="op-receipt-dl">
            <div>
              <dt>{t('receipt.period')}</dt>
              <dd>{periodText}</dd>
            </div>
            <div>
              <dt>{t('receipt.space')}</dt>
              <dd>{currentReceipt.spaceCode}</dd>
            </div>
            <div>
              <dt>{t('receipt.occupant')}</dt>
              <dd>{currentReceipt.occupantName}</dd>
            </div>
            <div>
              <dt>{t('receipt.date')}</dt>
              <dd>{dateText}</dd>
            </div>
            <div>
              <dt>{t('receipt.method')}</dt>
              <dd>{providerText}</dd>
            </div>
            <div>
              <dt>{t('receipt.fee')}</dt>
              <dd>{feeText}</dd>
            </div>
          </dl>
        </Card>

        <div className="op-receipt-view-actions">
          <Card className="op-receipt-view-qr">
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt={t('receipt.qrAlt', { number: currentReceipt.receiptNumber })}
                width={208}
                height={208}
                className="op-qr"
              />
            )}
            {!qrDataUrl && !qrFailed && (
              <div className="op-qr op-qr--loading">
                <Spinner label={t('common.loading')} taille="petit" />
              </div>
            )}
            {qrFailed && <p className="text-aide text-encre-douce">{t('receipt.qrError')}</p>}
            <p className="text-center text-aide text-encre-douce">{t('receipt.qrHint')}</p>
          </Card>

          <div className="op-receipt-view-buttons">
            <Button onClick={handleDownload}>{t('receipt.download')}</Button>
            <Button variante="secondaire" onClick={() => void handleShare()}>
              {t('receipt.share')}
            </Button>
          </div>

          {feedback && (
            <p role="status" className="text-center text-aide text-encre-douce">
              {feedback}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
