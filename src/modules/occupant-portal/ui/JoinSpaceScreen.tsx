import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Field, Icon, Message } from '@shared/design-system';
import type { JoinFailure, OccupantPortalController } from '../application/useOccupantPortal';
import { DEMO_JOIN_CODES, formatJoinCodeInput } from '../domain/join-code';
import { LanguagePill, PortalError, PortalLoading } from './PortalBits';

export function JoinSpaceScreen({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [failure, setFailure] = useState<JoinFailure | null>(null);
  const { loading, loadError, refresh, occupant, spaceViews, joinWithCode } = controller;

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;

  const hasSpaces = spaceViews.length > 0;
  const occupantMissing = !occupant;
  const errorMessage =
    failure === 'INVALID'
      ? t('join.invalid')
      : failure === 'ALREADY'
        ? t('join.already')
        : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (occupantMissing) return;
    const result = joinWithCode(code);
    if (result.ok) {
      navigate('/portal/accueil', { replace: true });
      return;
    }
    setFailure(result.reason);
  }

  return (
    <div className="op-join-shell flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-4">
        {hasSpaces ? (
          <button type="button" className="op-back" onClick={() => navigate('/portal/accueil')}>
            <Icon nom="retour" className="size-5" />
            <span>{t('common.back')}</span>
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
        <LanguagePill />
      </header>

      <form className="flex flex-1 flex-col" onSubmit={handleSubmit} noValidate>
        <main className="grid content-start gap-5 px-4 pb-6 pt-8">
          <div className="grid gap-3">
            <span className="sp-vide-icone">
              <img src="/samaplace-symbol.png" alt="SamaPlace" width="56" height="56" className="size-10 object-contain" />
            </span>
            <h1 className="text-titre-1 text-primaire">
              {hasSpaces ? t('join.addTitle') : t('join.title')}
            </h1>
            <p className="text-corps text-encre-douce">{t('join.lead')}</p>
          </div>

          {occupantMissing ? (
            <Message ton="erreur" titre={t('join.noOccupant')} />
          ) : (
            <Card className="grid gap-4">
              <div className="op-join">
                <Field
                  id="op-join-code"
                  libelle={t('join.label')}
                  value={code}
                  onChange={(event) => {
                    setCode(formatJoinCodeInput(event.target.value));
                    if (failure) setFailure(null);
                  }}
                  placeholder={t('join.placeholder')}
                  autoCapitalize="characters"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aide={failure ? undefined : t('join.help')}
                  erreur={errorMessage}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-aide text-encre-douce">{t('join.demoHint')}</span>
                {DEMO_JOIN_CODES.map((entry) => (
                  <button
                    key={entry.code}
                    type="button"
                    className="sp-puce"
                    aria-pressed={code === entry.code}
                    onClick={() => {
                      setCode(entry.code);
                      if (failure) setFailure(null);
                    }}
                  >
                    {entry.code}
                  </button>
                ))}
              </div>
            </Card>
          )}
        </main>

        <div className="op-cta">
          {occupantMissing ? (
            <Button variante="secondaire" onClick={() => refresh()}>
              {t('common.retry')}
            </Button>
          ) : (
            <Button type="submit" disabled={code.trim() === ''}>
              {t('join.submit')}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
