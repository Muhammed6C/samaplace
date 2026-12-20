import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Incident, OfflineSyncItem } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { localIncidentAdapter } from '@modules/arrears-incidents/infrastructure/local-incident.adapter';
import {
  enqueueOfflineIncident,
  flushOfflineIncidents,
  listPendingOfflineIncidents,
  type OfflineIncidentPayload,
} from '@modules/occupants-leases/infrastructure/offline-incident-queue';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FileField,
  Icon,
  Message,
  SelectField,
  TextareaField,
} from '@shared/design-system';

export interface OccupantIncidentPanelProps {
  ctx: ExecutionContext;
  spaceId: string;
}

async function compressPhotoWithFallback(file: File): Promise<Blob> {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    return file;
  }

  return new Promise<Blob>((resolve) => {
    try {
      const worker = new Worker(
        new URL('../../../shared/workers/image-compressor.worker.ts', import.meta.url),
        { type: 'module' },
      );

      const cleanup = () => worker.terminate();

      worker.onmessage = (event: MessageEvent<{ ok: boolean; blob?: Blob }>) => {
        cleanup();
        if (event.data?.ok && event.data.blob) {
          resolve(event.data.blob);
        } else {
          resolve(file);
        }
      };

      worker.onerror = () => {
        cleanup();
        resolve(file);
      };

      worker.postMessage({ file, maxWidth: 1024, quality: 0.72 });
    } catch {
      resolve(file);
    }
  });
}

function mapIncidentBadge(
  status: Incident['status'],
  t: typeof leasesFr,
): { statut: 'nouveau' | 'attente' | 'paye'; label: string } {
  if (status === 'RESOLVED') {
    return { statut: 'paye', label: t.incidentStatusResolved };
  }
  if (status === 'IN_PROGRESS') {
    return { statut: 'attente', label: t.incidentStatusInProgress };
  }
  return { statut: 'nouveau', label: t.incidentStatusOpen };
}

export function OccupantIncidentPanel({ ctx, spaceId }: OccupantIncidentPanelProps) {
  const { i18n } = useTranslation();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [pendingItems, setPendingItems] = useState<OfflineSyncItem[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [category, setCategory] = useState<Incident['category']>('INFRASTRUCTURE');
  const [description, setDescription] = useState('');
  const [compressedPhoto, setCompressedPhoto] = useState<Blob | undefined>(undefined);
  const [photoSizeKb, setPhotoSizeKb] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [reopeningId, setReopeningId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [offlineMessage, setOfflineMessage] = useState<string | null>(null);

  async function refreshAll(activeFlag: { current: boolean }) {
    if (!ctx.tenantId) return;
    const [allIncidents, pending] = await Promise.all([
      localIncidentAdapter.listIncidents(ctx),
      listPendingOfflineIncidents(ctx.actorUserId, ctx.tenantId),
    ]);
    if (!activeFlag.current) return;
    setIncidents(allIncidents.filter((inc) => inc.reporterUserId === ctx.actorUserId));
    setPendingItems(pending);
  }

  useEffect(() => {
    const activeFlag = { current: true };
    setIncidents([]);
    setPendingItems([]);
    setErrorMessage(null);
    setSuccessMessage(null);
    setOfflineMessage(null);

    if (!ctx.tenantId) return;

    const syncAndLoad = async () => {
      if (typeof navigator === 'undefined' || navigator.onLine) {
        const synced = await flushOfflineIncidents(ctx);
        if (synced > 0 && activeFlag.current) {
          setSuccessMessage(t.incidentOfflineSynced);
        }
      }
      await refreshAll(activeFlag);
    };

    void syncAndLoad();

    const handleOnline = () => {
      setIsOnline(true);
      void syncAndLoad();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      activeFlag.current = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [ctx.tenantId, ctx.actorUserId]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setCompressedPhoto(undefined);
      setPhotoSizeKb(null);
      return;
    }
    const blob = await compressPhotoWithFallback(file);
    setCompressedPhoto(blob);
    setPhotoSizeKb(Math.max(1, Math.round(blob.size / 1024)));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (!description.trim()) {
      setErrorMessage(t.incidentDescriptionRequired);
      setSuccessMessage(null);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setOfflineMessage(null);

    try {
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      if (!online) {
        const queued = await enqueueOfflineIncident(
          ctx,
          {
            spaceId,
            reporterUserId: ctx.actorUserId,
            category,
            description: description.trim(),
          },
          compressedPhoto,
        );
        setPendingItems((prev) => [queued, ...prev]);
        setDescription('');
        setCompressedPhoto(undefined);
        setPhotoSizeKb(null);
        setOfflineMessage(t.incidentOfflineSaved);
        return;
      }

      const created = await localIncidentAdapter.createIncident(
        ctx,
        {
          spaceId,
          reporterUserId: ctx.actorUserId,
          category,
          description: description.trim(),
        },
        compressedPhoto,
      );
      setIncidents((prev) => [created, ...prev]);
      setDescription('');
      setCompressedPhoto(undefined);
      setPhotoSizeKb(null);
      setSuccessMessage(t.incidentSuccess);
    } catch {
      setErrorMessage(t.incidentSubmitError);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRetrySync() {
    if (retrying) return;
    setRetrying(true);
    try {
      const synced = await flushOfflineIncidents(ctx);
      if (synced > 0) {
        setSuccessMessage(t.incidentOfflineSynced);
      }
      await refreshAll({ current: true });
    } finally {
      setRetrying(false);
    }
  }

  async function handleReopen(incidentId: string) {
    if (reopeningId) return;
    setReopeningId(incidentId);
    try {
      const updated = await localIncidentAdapter.updateIncidentStatus(ctx, incidentId, 'OPEN');
      setIncidents((prev) => prev.map((inc) => (inc.id === incidentId ? updated : inc)));
    } finally {
      setReopeningId(null);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-5">
        <h2 className="flex items-center gap-2 text-[19px] leading-[26px] font-bold text-primaire">
          <Icon nom="signaler" className="h-5 w-5 shrink-0" />
          <span>{t.incidentSectionTitle}</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <SelectField
            libelle={t.incidentCategoryLabel}
            value={category}
            onChange={(e) => setCategory(e.target.value as Incident['category'])}
            disabled={submitting}
            options={[
              { valeur: 'INFRASTRUCTURE', libelle: t.incidentCategoryInfrastructure },
              { valeur: 'SECURITY', libelle: t.incidentCategorySecurity },
              { valeur: 'CLEANING', libelle: t.incidentCategoryCleaning },
              { valeur: 'DISPUTE', libelle: t.incidentCategoryDispute },
            ]}
          />

          <TextareaField
            libelle={t.incidentDescriptionLabel}
            placeholder={t.incidentDescriptionPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />

          <FileField
            libelle={t.incidentPhotoLabel}
            aide={
              photoSizeKb !== null
                ? t.incidentPhotoCompressed.replace('{{size}}', String(photoSizeKb))
                : t.incidentPhotoHelp
            }
            accept="image/*"
            onChange={handleFileChange}
            disabled={submitting}
          />

          {errorMessage && (
            <div role="alert">
              <Message ton="erreur">{errorMessage}</Message>
            </div>
          )}

          {offlineMessage && (
            <div role="status">
              <Message ton="attente">{offlineMessage}</Message>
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
            icone="signaler"
            chargement={submitting}
            texteChargement={t.incidentSubmitting}
            disabled={submitting || !description.trim()}
          >
            {t.incidentSubmit}
          </Button>
        </form>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[19px] leading-[26px] font-bold text-primaire">
            {t.incidentListTitle}
          </h3>
          {pendingItems.length > 0 && isOnline && (
            <Button
              variante="secondaire"
              taille="compact"
              icone="rappel"
              chargement={retrying}
              onClick={handleRetrySync}
            >
              {t.incidentOfflineRetry}
            </Button>
          )}
        </div>

        {pendingItems.length > 0 && (
          <div className="space-y-3">
            {pendingItems.map((item) => {
              const payload = JSON.parse(item.payloadJson) as OfflineIncidentPayload;
              return (
                <Card key={item.id} className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[16px] font-semibold text-encre-douce">
                      {item.createdAt.slice(0, 10)}
                    </span>
                    <Badge statut="attente">{t.incidentOfflinePendingBadge}</Badge>
                  </div>
                  <p className="text-[17px] leading-[26px] text-encre">{payload.description}</p>
                </Card>
              );
            })}
          </div>
        )}

        {incidents.length === 0 && pendingItems.length === 0 ? (
          <EmptyState
            icone="signaler"
            titre={t.incidentEmptyTitle}
            texte={t.incidentEmptyDescription}
          />
        ) : (
          <div className="space-y-3">
            {incidents.map((inc) => {
              const badge = mapIncidentBadge(inc.status, t);
              return (
                <Card key={inc.id} className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[16px] font-semibold text-encre-douce">
                      {inc.createdAt.slice(0, 10)}
                    </span>
                    <Badge statut={badge.statut}>{badge.label}</Badge>
                  </div>
                  <p className="text-[17px] leading-[26px] text-encre">{inc.description}</p>
                  {inc.status === 'RESOLVED' && (
                    <Button
                      variante="secondaire"
                      taille="compact"
                      icone="signaler"
                      chargement={reopeningId === inc.id}
                      onClick={() => handleReopen(inc.id)}
                    >
                      {t.incidentReopenAction}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
