import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import type { Incident } from '@core/contracts/domain-types';
import {
  Button,
  Card,
  FieldHelp,
  Icon,
  Message,
  Spinner,
  TextareaField,
} from '@shared/design-system';
import type { OccupantPortalController, ReportFailure } from '../application/useOccupantPortal';
import { formatLongDate } from '../domain/rent-view';
import { compressImageFile } from '../infrastructure/compress-image';
import { LanguagePill, PortalError, PortalLoading } from './PortalBits';

type UpdateFeedback = { ton: 'succes' | 'erreur'; text: string } | null;

const STATUS_RANK: Record<Incident['status'], number> = {
  OPEN: 0,
  IN_PROGRESS: 1,
  RESOLVED: 2,
};

const STATUS_BADGE: Record<Incident['status'], string> = {
  OPEN: 'op-report-state--open',
  IN_PROGRESS: 'op-report-state--seen',
  RESOLVED: 'op-report-state--resolved',
};

const STATUS_LABEL_KEY: Record<Incident['status'], string> = {
  OPEN: 'report.timelineSent',
  IN_PROGRESS: 'report.timelineSeen',
  RESOLVED: 'report.timelineResolved',
};

function IncidentCard({
  incident,
  busy,
  loadMediaBlob,
  onResolve,
  onReopen,
}: {
  incident: Incident;
  busy: boolean;
  loadMediaBlob: (mediaBlobId: string) => Promise<Blob | null>;
  onResolve: () => void;
  onReopen: () => void;
}) {
  const { t } = useTranslation('occupant-portal');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!incident.mediaBlobId) {
      setPhotoUrl(null);
      return;
    }
    let active = true;
    let objectUrl: string | null = null;
    void loadMediaBlob(incident.mediaBlobId).then((blob) => {
      if (!active || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setPhotoUrl(objectUrl);
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [incident.mediaBlobId, loadMediaBlob]);

  const rank = STATUS_RANK[incident.status];
  const steps = [
    t('report.timelineSent'),
    t('report.timelineSeen'),
    t('report.timelineResolved'),
  ];
  const isResolved = incident.status === 'RESOLVED';

  return (
    <Card as="article" className="grid gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-aide text-encre-douce">
          {t('report.sentOn', { date: formatLongDate(new Date(incident.createdAt)) })}
        </p>
        <span className={`op-report-state ${STATUS_BADGE[incident.status]}`}>
          <Icon nom={isResolved ? 'coche' : 'info'} className="size-4.5 shrink-0" />
          {t(STATUS_LABEL_KEY[incident.status])}
        </span>
      </div>

      <p className="text-corps text-encre">{incident.description}</p>

      {photoUrl && (
        <img
          src={photoUrl}
          alt={t('report.photoAttached')}
          className="op-incident-photo"
        />
      )}

      <ol className="op-track" aria-label={t('report.timelineLabel')}>
        {steps.map((label, index) => {
          const done = index <= rank;
          const current = index === rank;
          return (
            <li
              key={label}
              className={`op-track-step ${done ? 'op-track-step--done' : ''} ${
                current ? 'op-track-step--current' : ''
              }`}
              aria-current={current ? 'step' : undefined}
            >
              <span className="op-track-dot" aria-hidden="true">
                {done ? (
                  <Icon nom="coche" className="size-4" />
                ) : (
                  <span className="op-track-num">{index + 1}</span>
                )}
              </span>
              <span className="op-track-label">
                {label}
                {!done && <span className="sr-only"> — {t('report.timelineWaiting')}</span>}
              </span>
            </li>
          );
        })}
      </ol>

      {isResolved ? (
        <Button variante="secondaire" disabled={busy} onClick={onReopen}>
          {t('report.reopen')}
        </Button>
      ) : (
        <Button variante="secondaire" disabled={busy} onClick={onResolve}>
          {t('report.markResolved')}
        </Button>
      )}
    </Card>
  );
}

export function ReportScreen({ controller }: { controller: OccupantPortalController }) {
  const { t } = useTranslation('occupant-portal');
  const {
    loading,
    loadError,
    refresh,
    selectedView,
    incidents,
    submitReport,
    updateIncidentStatus,
    loadMediaBlob,
  } = controller;

  const [description, setDescription] = useState('');
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formFailure, setFormFailure] = useState<ReportFailure | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [updateFeedback, setUpdateFeedback] = useState<UpdateFeedback>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  if (loading) return <PortalLoading />;
  if (loadError) return <PortalError onRetry={refresh} />;
  if (!selectedView) return <Navigate to="/portal/rejoindre" replace />;

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setFormFailure(null);
    setSent(false);
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      const url = URL.createObjectURL(compressed);
      setPhotoBlob(compressed);
      setPhotoPreview(url);
    } catch {
      setPhotoError(t('report.photoError'));
    } finally {
      setCompressing(false);
      input.value = '';
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormFailure(null);
    setSent(false);
    setUpdateFeedback(null);

    const trimmed = description.trim();
    if (trimmed.length === 0) {
      setDescriptionError(t('report.descriptionError'));
      return;
    }
    if (sending || compressing) return;

    setDescriptionError(null);
    setSending(true);
    const result = await submitReport({ description: trimmed, photo: photoBlob });
    setSending(false);
    if (result.ok) {
      setSent(true);
      setDescription('');
      setPhotoBlob(null);
      setPhotoPreview(null);
      return;
    }
    setFormFailure(result.reason);
  }

  async function handleStatusChange(incidentId: string, status: Incident['status']) {
    if (busyId) return;
    setBusyId(incidentId);
    setUpdateFeedback(null);
    const ok = await updateIncidentStatus(incidentId, status);
    setBusyId(null);
    if (!ok) {
      setUpdateFeedback({ ton: 'erreur', text: t('report.updateError') });
      return;
    }
    setUpdateFeedback({
      ton: 'succes',
      text: status === 'RESOLVED' ? t('report.resolvedMsg') : t('report.reopenedMsg'),
    });
  }

  return (
    <div className="op-page flex flex-1 flex-col">
      <header className="px-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-titre-1 text-primaire">{t('report.title')}</h1>
            <p className="text-aide text-encre-douce">{selectedView.space.code}</p>
          </div>
          <div className="op-mobile-only">
            <LanguagePill />
          </div>
        </div>
      </header>

      <main className="op-report-grid px-4 pb-6 pt-4">
        <div className="grid content-start gap-4">
          <p className="text-corps text-encre-douce">{t('report.lead')}</p>

          <form id="op-report-form" className="grid gap-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
            {sent && <Message ton="succes" titre={t('report.sentTitle')}>{t('report.sentText')}</Message>}

            {formFailure && (
              <Message ton="erreur" titre={t('report.errorTitle')}>
                {formFailure === 'OFFLINE' ? t('report.offlineText') : t('report.errorText')}
              </Message>
            )}

            <div className="grid gap-2">
              <label className={`op-photo-area ${photoPreview ? 'op-photo-area--filled' : ''}`} htmlFor="op-report-photo">
                <input
                  id="op-report-photo"
                  className="op-photo-input"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(event) => void handlePhotoChange(event)}
                  disabled={compressing || sending}
                />
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt={t('report.photoAlt')}
                    className="op-photo-preview"
                  />
                ) : (
                  <span className="op-photo-icon" aria-hidden="true">
                    <Icon nom="plus" className="size-8" />
                  </span>
                )}
                <span className="op-photo-label">
                  {photoPreview ? t('report.photoChange') : t('report.photo')}
                </span>
              </label>

              {compressing && (
                <Spinner label={t('report.photoCompressing')} taille="petit" className="justify-start" />
              )}
              {photoError && <FieldHelp ton="erreur">{photoError}</FieldHelp>}
              <p className="text-aide text-encre-douce">{t('report.photoHint')}</p>
            </div>

            <TextareaField
              libelle={t('report.descriptionLabel')}
              placeholder={t('report.descriptionPlaceholder')}
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value);
                if (descriptionError) setDescriptionError(null);
                if (sent) setSent(false);
              }}
              maxLength={600}
              erreur={descriptionError ?? undefined}
              disabled={sending}
            />
          </form>

          <div className="op-cta op-cta--inline">
            <Button
              type="submit"
              form="op-report-form"
              disabled={sending || compressing}
              chargement={sending}
              texteChargement={t('report.sending')}
            >
              {t('report.submit')}
            </Button>
          </div>
        </div>

        <section className="grid content-start gap-3" aria-labelledby="op-reports-title">
          <h2 id="op-reports-title" className="text-titre-3 text-encre">
            {t('report.listTitle')}
          </h2>

          {updateFeedback && (
            <Message
              ton={updateFeedback.ton === 'succes' ? 'succes' : 'erreur'}
              titre={updateFeedback.text}
            />
          )}

          {incidents.length === 0 ? (
            <p className="text-corps text-encre-douce">{t('report.empty')}</p>
          ) : (
            incidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                busy={busyId === incident.id}
                loadMediaBlob={loadMediaBlob}
                onResolve={() => void handleStatusChange(incident.id, 'RESOLVED')}
                onReopen={() => void handleStatusChange(incident.id, 'OPEN')}
              />
            ))
          )}
        </section>
      </main>
    </div>
  );
}
