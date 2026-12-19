import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createClaim,
  type ClaimMobileMoneyProvider,
  type PaymentClaim,
} from '@modules/occupants-leases/infrastructure/local-payment-claim.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import {
  Button,
  Card,
  Field,
  Icon,
  Message,
  SelectField,
  TextareaField,
} from '@shared/design-system';

export interface PaymentClaimFormProps {
  actorUserId: string;
  tenantId: string;
  installmentId: string;
  onSubmitted: (claim: PaymentClaim) => void;
}

export function PaymentClaimForm({
  actorUserId,
  tenantId,
  installmentId,
  onSubmitted,
}: PaymentClaimFormProps) {
  const { i18n } = useTranslation();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [provider, setProvider] = useState<ClaimMobileMoneyProvider>('WAVE');
  const [transactionRef, setTransactionRef] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await createClaim({
        actorUserId,
        tenantId,
        installmentId,
        provider,
        transactionRef,
        note,
      });

      if (result.ok) {
        setTransactionRef('');
        setNote('');
        setSuccessMessage(t.claimSuccess);
        onSubmitted(result.claim);
      } else {
        setErrorMessage(t.claimInvalidRefError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <h2 className="flex items-center gap-2 text-[19px] leading-[26px] font-bold text-primaire">
        <Icon nom="securite" className="h-5 w-5 shrink-0" />
        <span>{t.claimTitle}</span>
      </h2>

      <Message ton="info">{t.claimSecurityNotice}</Message>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <SelectField
          libelle={t.claimProviderLabel}
          value={provider}
          onChange={(e) => setProvider(e.target.value as ClaimMobileMoneyProvider)}
          disabled={submitting}
          options={[
            { valeur: 'WAVE', libelle: t.providerWave },
            { valeur: 'ORANGE_MONEY', libelle: t.providerOrangeMoney },
            { valeur: 'FREE_MONEY', libelle: t.providerFreeMoney },
          ]}
        />

        <Field
          libelle={t.claimRefLabel}
          aide={t.claimRefHelp}
          placeholder="TXN-849201"
          value={transactionRef}
          onChange={(e) => setTransactionRef(e.target.value)}
          disabled={submitting}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
        />

        <TextareaField
          libelle={t.claimNoteLabel}
          placeholder={t.claimNotePlaceholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={submitting}
        />

        {errorMessage && (
          <div role="alert">
            <Message ton="erreur">{errorMessage}</Message>
          </div>
        )}

        {successMessage && (
          <div role="status">
            <Message ton="succes">{successMessage}</Message>
          </div>
        )}

        <Button
          type="submit"
          variante="secondaire"
          icone="securite"
          chargement={submitting}
          texteChargement={t.claimSubmitting}
          disabled={submitting || !transactionRef.trim()}
        >
          {t.claimSubmit}
        </Button>
      </form>
    </Card>
  );
}
