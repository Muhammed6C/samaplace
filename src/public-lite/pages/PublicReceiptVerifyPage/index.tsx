import { useEffect, useState } from 'react';
import type { Receipt, SupportedLocale } from '@core/contracts/domain-types';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { getLiteText } from '@public-lite/i18n-minimal';
import { verifyPublicReceipt } from '@public-lite/services/lite-payment.service';

interface Props {
  receiptCode: string;
  locale: SupportedLocale;
}

export function PublicReceiptVerifyPage({ receiptCode, locale }: Props) {
  const txt = getLiteText(locale);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    void verifyPublicReceipt(receiptCode).then((res) => {
      setReceipt(res);
      setChecked(true);
    });
  }, [receiptCode]);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">{txt.verifyHeading}</h2>
      {!checked ? (
        <p className="text-sm text-slate-500">Vérification...</p>
      ) : receipt ? (
        <div className="rounded-lg border border-emerald-400 bg-emerald-50 p-4 text-sm space-y-1">
          <p className="font-bold text-emerald-900">{txt.validReceipt}</p>
          <p>N° : {receipt.receiptNumber}</p>
          <p>Occupant : {receipt.occupantName}</p>
          <p>Montant : {formatFcfa(receipt.amountPaidFcfa, locale)}</p>
          <p className="text-xs text-slate-600">Empreinte : {receipt.verificationHash}</p>
        </div>
      ) : (
        <div className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
          {txt.invalidReceipt} ({receiptCode})
        </div>
      )}
    </section>
  );
}
