import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import { Check, Download, ReceiptText, Share2, X } from 'lucide-react';
import type { Receipt } from '@core/contracts/domain-types';
import { formatMontant, initiales } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { PROVIDER_NAME_KEYS } from '../domain/providers';
import { formatLongDate, formatShortDate, periodMonthLabel } from '../domain/rent-view';
import { LanguagePill, PortalError, PortalLoading, useReceiptQrCode } from './PortalBits';
import { downloadReceiptHtml, shareReceipt } from './receipt-export';
import './receipts-screen.css';

type ReceiptGroup = { key: string; label: string; month: string; receipts: Receipt[] };

function groupKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

export function ReceiptsScreen({ controller }: { controller: OccupantPortalController }) {
  const { t, i18n } = useTranslation('occupant-portal');
  const { loading, loadError, refresh, selectedView, receipts, intents, occupant } = controller;
  const [filter, setFilter] = useState('all');
  const [selectedNumber, setSelectedNumber] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStart = useRef<number | null>(null);

  const groups = useMemo<ReceiptGroup[]>(() => {
    const formatter = new Intl.DateTimeFormat(i18n.language === 'wo' ? 'fr-SN' : 'fr-FR', {
      month: 'long',
      year: 'numeric',
    });
    const mapped = new Map<string, ReceiptGroup>();
    for (const receipt of [...receipts].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt))) {
      const date = new Date(receipt.issuedAt);
      const key = groupKey(date);
      const existing = mapped.get(key);
      if (existing) existing.receipts.push(receipt);
      else {
        const label = formatter.format(date);
        mapped.set(key, { key, label: label.toUpperCase(), month: label.split(' ')[0] ?? label, receipts: [receipt] });
      }
    }
    return [...mapped.values()];
  }, [i18n.language, receipts]);

  const visibleGroups = filter === 'all' ? groups : groups.filter((group) => group.key === filter);
  const visibleReceipts = visibleGroups.flatMap((group) => group.receipts);
  const selectedReceipt =
    visibleReceipts.find((receipt) => receipt.receiptNumber === selectedNumber) ??
    visibleReceipts[0] ??
    null;
  const receiptQr = useReceiptQrCode(selectedReceipt?.receiptNumber);

  useEffect(() => {
    if (!selectedNumber && receipts[0]) setSelectedNumber(receipts[0].receiptNumber);
  }, [receipts, selectedNumber]);

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [sheetOpen]);

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  const rentLabelFor = (receipt: Receipt) => {
    const installment = selectedView.installments.find((view) => view.installment.id === receipt.installmentId);
    const month = installment ? periodMonthLabel(installment.installment.periodLabel) : null;
    return month ? t('home.rentOf', { month }) : t('home.rentFallback');
  };
  const providerFor = (receipt: Receipt) => {
    const intent = intents.find((item) => item.id === receipt.paymentIntentId);
    return intent ? t(PROVIDER_NAME_KEYS[intent.provider]) : '—';
  };
  const selectReceipt = (receipt: Receipt, openSheet = false) => {
    setSelectedNumber(receipt.receiptNumber);
    setFeedback(null);
    if (openSheet) setSheetOpen(true);
  };
  const selectFromList = (receipt: Receipt) => {
    selectReceipt(receipt, window.matchMedia('(max-width: 1023px)').matches);
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, receipt: Receipt) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const list = visibleGroups.flatMap((group) => group.receipts);
    const next = list[list.findIndex((item) => item.id === receipt.id) + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!next) return;
    selectReceipt(next);
    document.getElementById(`receipt-${next.id}`)?.focus();
  };
  const handleDownload = () => {
    if (!selectedReceipt) return;
    const ok = downloadReceiptHtml({ receipt: selectedReceipt, installments: selectedView.installments, intents, qrDataUrl: receiptQr.qrDataUrl, verifyUrl: receiptQr.verifyUrl, t });
    setFeedback(ok ? t('receipt.downloaded') : t('receipt.downloadError'));
  };
  const handleShare = async () => {
    if (!selectedReceipt) return;
    const result = await shareReceipt({ receipt: selectedReceipt, verifyUrl: receiptQr.verifyUrl, t });
    if (result === 'shared') setFeedback(t('receipt.shared'));
    else if (result === 'copied') setFeedback(t('receipt.copied'));
    else if (result === 'fallback') setFeedback(t('receipt.copyFallback', { number: selectedReceipt.receiptNumber }));
    else if (result === 'error') setFeedback(t('receipt.shareError'));
  };
  const spaceName = selectedView.site?.name ?? selectedView.space.code;

  return (
    <div className="op-receipts">
      <header className="op-receipts-header">
        <div className="op-receipts-mobile-brand">
          <span className="op-brand-mark"><img src="/samaplace-symbol.png" alt="SamaPlace" width="36" height="36" fetchPriority="high" /><span>SamaPlace</span></span>
          <div className="op-receipts-mobile-actions">
            <button type="button" className="op-receipts-mobile-language" onClick={() => void i18n.changeLanguage(i18n.language === 'fr' ? 'wo' : 'fr')}>FR · Wolof</button>
            <span className="op-receipts-avatar" aria-label={occupant?.fullName}>{initiales(occupant?.fullName ?? '')}</span>
          </div>
        </div>
        <div className="op-receipts-heading-row">
          <div><h1>{t('receipts.title')}</h1><p>{selectedView.space.code} · {spaceName}</p></div>
          <div className="op-receipts-language"><LanguagePill /></div>
        </div>
      </header>

      {receipts.length === 0 ? (
        <main className="op-receipts-empty"><ReceiptText size={36} aria-hidden="true" /><p>{t('receipts.emptyTitle')}</p><span>{t('receipts.emptyText')}</span></main>
      ) : <>
        <div className="op-receipts-filters" role="tablist" aria-label={t('receipts.title')}>
          {groups.map((group) => <button key={group.key} type="button" role="tab" aria-selected={filter === group.key} aria-current={filter === group.key ? 'true' : undefined} className={filter === group.key ? 'is-active' : ''} onClick={() => setFilter(group.key)}>{group.month}</button>)}
        </div>
        <main className="op-receipts-grid">
          <section className="op-receipts-list" aria-label={t('receipts.title')}>
            {visibleGroups.map((group) => <div key={group.key} className="op-receipts-group"><h2>{group.label}</h2>
              {group.receipts.map((receipt, index) => {
                const selected = selectedReceipt?.receiptNumber === receipt.receiptNumber;
                return <button key={receipt.id} id={`receipt-${receipt.id}`} type="button" className={`op-receipt-row${selected ? ' is-selected' : ''}`} onClick={() => selectFromList(receipt)} onKeyDown={(event) => onKeyDown(event, receipt)} style={{ '--receipt-index': Math.min(index, 5) } as React.CSSProperties}>
                  <span className="op-receipt-row-icon"><ReceiptText size={21} aria-hidden="true" /></span>
                  <span className="op-receipt-row-copy"><strong>{rentLabelFor(receipt)}</strong><span>{formatShortDate(new Date(receipt.issuedAt))} · {providerFor(receipt)}</span><span className="op-receipt-number">{receipt.receiptNumber}</span></span>
                  <span className="op-receipt-row-value"><strong>{formatMontant(receipt.amountPaidFcfa, 'FCFA')}</strong><PaidBadge label={t('status.paid')} /></span>
                  <span className="op-receipt-mobile-footer"><span>N° {receipt.receiptNumber.match(/(\d{4,})$/)?.[1] ?? receipt.receiptNumber}</span><span>Voir le reçu ›</span></span>
                </button>;
              })}
            </div>)}
          </section>
          {selectedReceipt && <ReceiptDetails receipt={selectedReceipt} title={rentLabelFor(selectedReceipt)} provider={providerFor(selectedReceipt)} qrDataUrl={receiptQr.qrDataUrl} qrFailed={receiptQr.qrFailed} onDownload={handleDownload} onShare={() => void handleShare()} feedback={feedback} t={t} />}
        </main>
      </>}

      {sheetOpen && selectedReceipt && <div className="op-receipts-sheet-overlay" onClick={() => setSheetOpen(false)}><section className="op-receipts-sheet" role="dialog" aria-modal="true" aria-label={t('receipt.title')} style={{ transform: `translate3d(0, ${dragOffset}px, 0)` }} onClick={(event) => event.stopPropagation()}>
        <button type="button" className="op-receipts-sheet-handle" aria-label={t('common.close')} onPointerDown={(event) => { dragStart.current = event.clientY; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (dragStart.current !== null) setDragOffset(Math.max(0, event.clientY - dragStart.current)); }} onPointerUp={() => { if (dragOffset > 96) setSheetOpen(false); setDragOffset(0); dragStart.current = null; }} />
        <button type="button" className="op-receipts-sheet-close" onClick={() => setSheetOpen(false)} aria-label={t('common.close')}><X size={20} /></button>
        <ReceiptDetails receipt={selectedReceipt} title={rentLabelFor(selectedReceipt)} provider={providerFor(selectedReceipt)} qrDataUrl={receiptQr.qrDataUrl} qrFailed={receiptQr.qrFailed} onDownload={handleDownload} onShare={() => void handleShare()} feedback={feedback} t={t} mobile />
      </section></div>}
      <div className="sr-only" role="status" aria-live="polite">{selectedReceipt ? `${t('receipt.title')} ${selectedReceipt.receiptNumber}` : ''}</div>
    </div>
  );
}

function PaidBadge({ label }: { label: string }) { return <span className="op-receipt-paid"><Check size={14} aria-hidden="true" />{label}</span>; }

function ReceiptDetails({ receipt, title, provider, qrDataUrl, qrFailed, onDownload, onShare, feedback, t, mobile = false }: { receipt: Receipt; title: string; provider: string; qrDataUrl: string | null; qrFailed: boolean; onDownload: () => void; onShare: () => void; feedback: string | null; t: (key: string, options?: Record<string, unknown>) => string; mobile?: boolean }) {
  return <aside className={`op-receipt-details${mobile ? ' op-receipt-details--mobile' : ''}`}><p className="op-receipt-details-kicker">{t('receipt.title')}</p><div className="op-receipt-details-title"><h2>{title}</h2><PaidBadge label={t('status.paid')} /></div><p className="op-receipt-details-date">{formatLongDate(new Date(receipt.issuedAt))} · {provider}</p><p className="op-receipt-details-amount">{formatMontant(receipt.amountPaidFcfa, 'FCFA')}</p><div className="op-receipt-details-qr"><div><span>{t('receipt.number')}</span><strong>{receipt.receiptNumber}</strong></div>{qrDataUrl ? <img src={qrDataUrl} alt={t('receipt.qrAlt', { number: receipt.receiptNumber })} width={mobile ? 120 : 96} height={mobile ? 120 : 96} /> : <div className="op-receipt-qr-placeholder" aria-hidden="true" />}</div>{qrFailed && <p className="op-receipt-details-feedback">{t('receipt.qrError')}</p>}<button type="button" className="op-receipt-download" onClick={onDownload}><Download size={20} aria-hidden="true" />{t('receipt.download')}</button><button type="button" className="op-receipt-share" onClick={onShare}><Share2 size={20} aria-hidden="true" />{t('receipt.share')}</button>{feedback && <p className="op-receipt-details-feedback" role="status">{feedback}</p>}</aside>;
}
