import type { InstallmentView } from '@modules/occupant-portal/domain/rent-view';
import type { PaymentIntent, Receipt } from '@core/contracts/domain-types';
import { formatMontant } from '@shared/design-system';
import { PROVIDER_NAME_KEYS } from '@modules/occupant-portal/domain/providers';
import { formatLongDate, periodMonthLabel } from '@modules/occupant-portal/domain/rent-view';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

export interface ReceiptDocumentParams {
  title: string;
  heading: string;
  paid: string;
  number: string;
  numberLabel: string;
  amount: string;
  amountLabel: string;
  rows: Array<{ label: string; value: string }>;
  qrDataUrl: string | null;
  qrAlt: string;
  qrHint: string;
  issuedBy: string;
  verifyLabel: string;
}

export function buildReceiptHtml(params: ReceiptDocumentParams): string {
  const rows = params.rows
    .map(
      (row) =>
        `<div class="row"><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}</dd></div>`
    )
    .join('');
  const qr = params.qrDataUrl
    ? `<img class="qr" src="${escapeHtml(params.qrDataUrl)}" width="208" height="208" alt="${escapeHtml(params.qrAlt)}" />`
    : '';

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(params.title)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px; background: #e8f6ff; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 440px; margin: 0 auto; }
  .brand { margin: 0 0 16px; color: #0b3d91; font-size: 20px; font-weight: 800; }
  .card { background: #ffffff; border-radius: 24px; padding: 24px; box-shadow: 0 8px 24px rgba(11, 61, 145, 0.08); }
  .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
  h1 { margin: 0; color: #0b3d91; font-size: 24px; line-height: 30px; }
  .badge { display: inline-block; background: #7fe7d6; color: #0b3d91; border-radius: 999px; padding: 6px 12px; font-size: 13px; font-weight: 700; white-space: nowrap; }
  .label { margin: 16px 0 2px; color: #64748b; font-size: 15px; font-weight: 500; }
  .value { margin: 0; font-size: 17px; font-weight: 600; overflow-wrap: anywhere; }
  .amount { margin: 0; color: #0b3d91; font-size: 30px; font-weight: 800; }
  dl { margin: 20px 0 0; }
  .row { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid #d6e6f3; }
  dt { color: #64748b; font-size: 15px; font-weight: 500; }
  dd { margin: 0; font-size: 17px; font-weight: 600; text-align: right; overflow-wrap: anywhere; }
  .qr-wrap { display: grid; justify-items: center; gap: 8px; margin-top: 20px; text-align: center; }
  .qr { width: 208px; height: 208px; border: 1px solid #d6e6f3; border-radius: 16px; padding: 8px; background: #ffffff; }
  .hint { margin: 0; color: #64748b; font-size: 15px; font-weight: 500; }
  .url { margin: 0; color: #1268b3; font-size: 14px; overflow-wrap: anywhere; }
  footer { margin-top: 20px; color: #64748b; font-size: 14px; line-height: 20px; text-align: center; }
</style>
</head>
<body>
<main>
  <p class="brand">SamaPlace</p>
  <section class="card">
    <div class="top"><h1>${escapeHtml(params.heading)}</h1><span class="badge">${escapeHtml(params.paid)}</span></div>
    <p class="label">${escapeHtml(params.numberLabel)}</p>
    <p class="value">${escapeHtml(params.number)}</p>
    <p class="label">${escapeHtml(params.amountLabel)}</p>
    <p class="amount">${escapeHtml(params.amount)}</p>
    <dl>${rows}</dl>
    <div class="qr-wrap">${qr}<p class="hint">${escapeHtml(params.qrHint)}</p></div>
  </section>
  <footer>
    <p>${escapeHtml(params.issuedBy)}</p>
    <p class="url">${escapeHtml(params.verifyLabel)}</p>
  </footer>
</main>
</body>
</html>`;
}

export function buildVerifyUrl(receiptNumber: string): string {
  if (typeof window === 'undefined' || !receiptNumber) return '';
  return `${window.location.origin}/public-lite.html?verify=${encodeURIComponent(receiptNumber)}`;
}

export function downloadReceiptHtml(args: {
  receipt: Receipt;
  installments: InstallmentView[];
  intents: PaymentIntent[];
  qrDataUrl: string | null;
  verifyUrl: string;
  t: (key: string, options?: Record<string, unknown>) => string;
}): boolean {
  const { receipt, installments, intents, qrDataUrl, verifyUrl, t } = args;
  if (!verifyUrl) return false;
  try {
    const installmentView = installments.find((v) => v.installment.id === receipt.installmentId);
    const month = installmentView ? periodMonthLabel(installmentView.installment.periodLabel) : null;
    const periodText = month
      ? t('receipt.docPeriod', { month })
      : installmentView?.installment.periodLabel ?? t('home.rentFallback');
    const intent = intents.find((item) => item.id === receipt.paymentIntentId);
    const providerText = intent ? t(PROVIDER_NAME_KEYS[intent.provider]) : '—';
    const dateText = formatLongDate(new Date(receipt.issuedAt));
    const amountText = formatMontant(receipt.amountPaidFcfa, 'FCFA');
    const feeText = formatMontant(receipt.feeFcfa, 'FCFA');

    const html = buildReceiptHtml({
      title: t('receipt.docTitle', { number: receipt.receiptNumber }),
      heading: t('receipt.title'),
      paid: t('status.paid'),
      number: receipt.receiptNumber,
      numberLabel: t('receipt.number'),
      amount: amountText,
      amountLabel: t('receipt.amount'),
      rows: [
        { label: t('receipt.period'), value: periodText },
        { label: t('receipt.space'), value: receipt.spaceCode },
        { label: t('receipt.occupant'), value: receipt.occupantName },
        { label: t('receipt.date'), value: dateText },
        { label: t('receipt.method'), value: providerText },
        { label: t('receipt.fee'), value: feeText },
      ],
      qrDataUrl,
      qrAlt: t('receipt.qrAlt', { number: receipt.receiptNumber }),
      qrHint: t('receipt.qrHint'),
      issuedBy: t('receipt.docIssuedBy'),
      verifyLabel: t('receipt.docVerify', { url: verifyUrl }),
    });

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `recu-${receipt.receiptNumber.replace(/[^A-Za-z0-9_-]/g, '_')}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

export async function shareReceipt(args: {
  receipt: Receipt;
  verifyUrl: string;
  t: (key: string, options?: Record<string, unknown>) => string;
}): Promise<'shared' | 'copied' | 'aborted' | 'fallback' | 'error'> {
  const { receipt, verifyUrl, t } = args;
  const amountText = formatMontant(receipt.amountPaidFcfa, 'FCFA');
  const text = t('receipt.shareText', {
    number: receipt.receiptNumber,
    amount: amountText,
    url: verifyUrl,
  });

  try {
    if (typeof navigator.share === 'function') {
      await navigator.share({
        title: t('receipt.shareTitle', { number: receipt.receiptNumber }),
        text,
        url: verifyUrl,
      });
      return 'shared';
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return 'copied';
    }
    return 'fallback';
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'aborted';
    return 'error';
  }
}
