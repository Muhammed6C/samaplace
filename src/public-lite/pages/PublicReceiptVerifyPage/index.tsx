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
        <p className="text-aide text-encre-douce">Vérification...</p>
      ) : receipt ? (
        <div className="space-y-2 rounded-carte border border-succes-texte bg-succes-doux p-5 text-corps">
          <p className="font-bold text-succes-texte">{txt.validReceipt}</p>
          <p>N° : {receipt.receiptNumber}</p>
          <p>Occupant : {receipt.occupantName}</p>
          <p>Montant : {formatFcfa(receipt.amountPaidFcfa, locale)}</p>
          <p className="text-mention text-encre-douce">Empreinte : {receipt.verificationHash}</p>
        </div>
      ) : (
        <div className="rounded-carte border border-alerte bg-alerte-doux p-5 text-corps text-alerte">
          {txt.invalidReceipt} ({receiptCode})
        </div>
      )}
    </section>
  );
}
