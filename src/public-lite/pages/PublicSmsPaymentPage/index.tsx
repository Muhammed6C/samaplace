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
        <p className="text-aide text-encre-douce">Lien introuvable (essayez token: sms-san-a101).</p>
      ) : receipt ? (
        <div className="rounded-carte border border-succes-texte bg-succes-doux p-5 text-corps">
          <p className="font-semibold text-succes-texte">Reçu émis : {receipt.receiptNumber}</p>
          <p>Montant : {formatFcfa(receipt.amountPaidFcfa, locale)}</p>
        </div>
      ) : (
        <div className="space-y-4 rounded-carte border border-bordure bg-carte p-5 text-corps shadow-carte">
          <p className="font-medium">{data.occupant.fullName} — {data.installment.periodLabel}</p>
          <div className="flex justify-between"><span>{txt.rent}</span><span>{formatFcfa(data.principal, locale)}</span></div>
          <div className="flex justify-between"><span>{txt.fees}</span><span>{formatFcfa(data.fee, locale)}</span></div>
          <div className="flex justify-between border-t border-bordure pt-3 font-bold"><span>{txt.total}</span><span className="tabular-nums text-primaire">{formatFcfa(data.total, locale)}</span></div>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as MobileMoneyProvider)}
            className="min-h-champ w-full rounded-champ border-2 border-bordure-champ bg-carte px-4 text-corps text-encre"
          >
            <option value="WAVE">Wave</option>
            <option value="ORANGE_MONEY">Orange Money</option>
            <option value="FREE_MONEY">Free Money</option>
          </select>
          <button
            type="button"
            disabled={submitting || data.principal <= 0}
            onClick={() => void handlePay()}
            aria-busy={submitting || undefined}
            className="mt-2 h-bouton w-full rounded-bouton bg-primaire text-bouton font-bold text-sur-primaire transition hover:bg-primaire-appuye disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
          >
            {submitting ? 'Paiement en cours…' : txt.payBtn}
          </button>
        </div>
      )}
    </section>
  );
}
