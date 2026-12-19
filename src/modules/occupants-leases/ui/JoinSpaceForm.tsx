import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  joinSpaceWithCode,
  type JoinedSpace,
} from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { Button, Card, Field, Icon, Message } from '@shared/design-system';

export interface JoinSpaceFormProps {
  actorUserId: string;
  onJoined: (space: JoinedSpace) => void;
}

export function JoinSpaceForm({ actorUserId, onJoined }: JoinSpaceFormProps) {
  const { i18n } = useTranslation();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [code, setCode] = useState('');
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
      const result = await joinSpaceWithCode(actorUserId, code);
      if (result.ok) {
        setCode('');
        setSuccessMessage(t.joinSpaceSuccess.replace('{{space}}', result.space.spaceLabel));
        onJoined(result.space);
      } else if (result.reason === 'ALREADY_JOINED') {
        setErrorMessage(t.joinSpaceAlreadyJoinedError);
      } else {
        setErrorMessage(t.joinSpaceInvalidError);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-[19px] leading-[26px] font-bold text-primaire">
          <Icon nom="plus" className="h-5 w-5 shrink-0" />
          <span>{t.joinSpaceTitle}</span>
        </h2>
        <p className="text-[16px] leading-[24px] text-encre-douce">{t.joinSpaceSubtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          libelle={t.joinSpaceCodeLabel}
          aide={t.joinSpaceCodeHelp}
          placeholder="SAMA-4F7K"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          disabled={submitting}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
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
          icone="plus"
          chargement={submitting}
          texteChargement={t.joinSpaceSubmitting}
          disabled={submitting || !code.trim()}
        >
          {t.joinSpaceSubmit}
        </Button>
      </form>
    </Card>
  );
}
