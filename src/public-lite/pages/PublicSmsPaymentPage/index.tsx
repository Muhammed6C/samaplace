import { useEffect, useState } from 'react';
import type { MobileMoneyProvider, Receipt, SupportedLocale } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { getLiteText } from '@public-lite/i18n-minimal';
import { loadPublicSmsPayment, submitLiteSandboxPayment } from '@public-lite/services/lite-payment.service';

interface Props {
  token: string;
  locale: SupportedLocale;
}

export function PublicSmsPaymentPage({ token, locale }: Props) {
  const txt = getLiteText(locale);
  const [data, setData] = useState<Awaited<ReturnType<typeof loadPublicSmsPayment>>>(null);
  const [provider, setProvider] = useState<MobileMoneyProvider>('WAVE');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    void loadPublicSmsPayment(token).then(setData);
  }, [token]);

  async function handlePay() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await submitLiteSandboxPayment(token, provider);
      setReceipt(res.receipt);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">{txt.payHeading}</h2>
      {!data ? (
        <p className="text-sm text-slate-600">Lien introuvable (essayez token: sms-san-a101).</p>
      ) : receipt ? (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm">
          <p className="font-semibold text-emerald-900">Reçu émis : {receipt.receiptNumber}</p>
          <p>Montant : {formatFcfa(receipt.amountPaidFcfa, locale)}</p>
        </div>
      ) : (
        <div className="space-y-3 rounded-lg border p-4 text-sm">
          <p className="font-medium">{data.occupant.fullName} — {data.installment.periodLabel}</p>
          <div className="flex justify-between"><span>{txt.rent}</span><span>{formatFcfa(data.principal, locale)}</span></div>
          <div className="flex justify-between"><span>{txt.fees}</span><span>{formatFcfa(data.fee, locale)}</span></div>
          <div className="flex justify-between font-bold border-t pt-2"><span>{txt.total}</span><span>{formatFcfa(data.total, locale)}</span></div>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as MobileMoneyProvider)}
            className="w-full rounded border p-2"
          >
            <option value="WAVE">Wave</option>
            <option value="ORANGE_MONEY">Orange Money</option>
            <option value="FREE_MONEY">Free Money</option>
          </select>
          <button
            type="button"
            disabled={submitting || data.principal <= 0}
            onClick={() => void handlePay()}
            className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white disabled:bg-slate-300"
          >
            {txt.payBtn}
          </button>
        </div>
      )}
    </section>
  );
}
