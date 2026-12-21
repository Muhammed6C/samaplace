import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import type { AuditLogEntry } from '@core/contracts/domain-types';
import type { AuditPort, ExecutionContext } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  Badge,
  Card,
  ConfirmDialog,
  DataTable,
  FileField,
  Message,
  SearchField,
  Skeleton,
  type DataTableColumn,
} from '@shared/design-system';
import {
  exportTenantBackup,
  restoreTenantBackup,
  type TenantBackupPayload,
} from '../domain/tenant-backup';
import { OwnerPageHeader } from './OwnerPageHeader';

export interface ProprietaireSecuritePageProps {
  ctx: ExecutionContext;
  auditPort: AuditPort;
}

export function ProprietaireSecuritePage({ ctx, auditPort }: ProprietaireSecuritePageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [integrity, setIntegrity] = useState<{ valid: boolean; brokenAtSequence?: number }>({
    valid: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [pendingRestore, setPendingRestore] = useState<TenantBackupPayload | null>(null);
  const [restoring, setRestoring] = useState(false);

  const tenantKey = ctx.tenantId ?? 'PLATFORM';

  async function refresh() {
    const [list, check] = await Promise.all([
      auditPort.listByTenant(tenantKey),
      auditPort.verifyChainIntegrity(tenantKey),
    ]);
    setEntries(list);
    setIntegrity(check);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void refresh()
      .catch(() => {
        if (active) setError(t('securite.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantKey]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) =>
      `${entry.action} ${entry.entityType} ${entry.afterSummary ?? ''} ${entry.beforeSummary ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [entries, query]);

  function handleExportAuditCsv() {
    const rows = [
      ['Sequence', 'Date', 'Action', 'Type', 'Entite', 'Avant', 'Apres'],
      ...filteredEntries.map((entry) => [
        String(entry.sequence),
        entry.timestamp,
        `"${entry.action.replace(/"/g, '""')}"`,
        `"${entry.entityType.replace(/"/g, '""')}"`,
        `"${entry.entityId.replace(/"/g, '""')}"`,
        `"${(entry.beforeSummary ?? '').replace(/"/g, '""')}"`,
        `"${(entry.afterSummary ?? '').replace(/"/g, '""')}"`,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `samaplace-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleExportBackup() {
    if (!ctx.tenantId) return;
    setError(null);
    setNotice(null);
    const payload = await exportTenantBackup(ctx.tenantId);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `samaplace-backup-${ctx.tenantId}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(t('securite.exportSuccess'));
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as TenantBackupPayload;
      setPendingRestore(parsed);
    } catch {
      setError(t('securite.restoreError'));
    }
  }

  async function confirmRestore() {
    if (!pendingRestore || !ctx.tenantId) return;
    setRestoring(true);
    setError(null);
    try {
      await restoreTenantBackup(ctx.tenantId, pendingRestore);
      await refresh();
      setPendingRestore(null);
      setNotice(t('securite.restoreSuccess'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('securite.restoreError'));
      setPendingRestore(null);
    } finally {
      setRestoring(false);
    }
  }

  const columns = useMemo<DataTableColumn<AuditLogEntry>[]>(
    () => [
      {
        key: 'date',
        header: t('securite.colDate'),
        sortValue: (row) => row.sequence,
        render: (row) =>
          formatLocalizedDate(row.timestamp, { dateStyle: 'medium', timeStyle: 'short' }, activeLocale),
      },
      {
        key: 'action',
        header: t('securite.colAction'),
        mobileRole: 'title',
        sortValue: (row) => row.action,
        render: (row) => <Badge statut="nouveau">{row.action}</Badge>,
      },
      {
        key: 'entity',
        header: t('securite.colEntity'),
        render: (row) => (
          <span className="break-all font-semibold text-encre">
            {row.entityType} · {row.entityId}
          </span>
        ),
      },
      {
        key: 'details',
        header: t('securite.colDetails'),
        render: (row) => (
          <span className="break-words text-aide text-encre-douce">
            {row.afterSummary ?? row.beforeSummary ?? '—'}
          </span>
        ),
      },
    ],
    [t, activeLocale]
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('securite.loading')}</p>
        <Skeleton forme="carte" className="h-44" />
        <Skeleton forme="carte" className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OwnerPageHeader
        icon={ShieldCheck}
        title={t('securite.title')}
        subtitle={t('securite.subtitle')}
      />

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <Message
        ton={integrity.valid ? 'succes' : 'erreur'}
        titre={
          integrity.valid
            ? t('securite.integrityValid', { count: entries.length })
            : t('securite.integrityBroken', { seq: integrity.brokenAtSequence ?? '?' })
        }
      />

      {/* Sauvegarde & Restauration */}
      <Card as="section" className="space-y-4 border border-bordure p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h2 className="text-titre-3 font-bold text-primaire">{t('securite.backupTitle')}</h2>
            <p className="mt-0.5 text-aide text-encre-douce">{t('securite.backupDesc')}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label={t('securite.exportButton')}
              title={t('securite.exportButton')}
              onClick={() => void handleExportBackup()}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-bouton bg-primaire text-white transition hover:bg-primaire/90"
            >
              <Download size={18} aria-hidden="true" />
            </button>
            {filteredEntries.length > 0 && (
              <button
                type="button"
                aria-label={t('securite.exportAuditCsv')}
                title={t('securite.exportAuditCsv')}
                onClick={handleExportAuditCsv}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
              >
                <FileSpreadsheet size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <FileField
              libelle={t('securite.restoreLabel')}
              accept=".json"
              onChange={(event) => void handleFileSelect(event)}
            />
          </div>
        </div>
      </Card>

      <Card as="section" className="border border-bordure p-4">
        <SearchField
          libelle={t('securite.searchLabel')}
          placeholder={t('securite.searchPlaceholder')}
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          clearLabel={tCommon('actions.clearSearch')}
        />
      </Card>

      {/* Vue mobile dédiée sans débordement horizontal */}
      <div className="space-y-3 md:hidden">
        {filteredEntries.length === 0 ? (
          <Card className="border border-bordure p-5 text-center">
            <p className="font-bold text-primaire">{t('securite.emptyTitle')}</p>
            <p className="mt-1 text-aide text-encre-douce">{t('securite.emptyText')}</p>
          </Card>
        ) : (
          filteredEntries.slice(0, 20).map((entry) => (
            <Card
              key={entry.id}
              className="min-w-0 space-y-2.5 overflow-hidden border border-bordure bg-carte p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-bordure pb-2.5">
                <Badge statut="nouveau">{entry.action}</Badge>
                <span className="text-xs font-medium text-encre-douce">
                  {formatLocalizedDate(
                    entry.timestamp,
                    { dateStyle: 'short', timeStyle: 'short' },
                    activeLocale
                  )}
                </span>
              </div>
              <div className="space-y-2 text-aide">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-encre-douce">{t('securite.colEntity')}</p>
                  <p className="break-all font-semibold text-encre">
                    {entry.entityType} · {entry.entityId}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-encre-douce">{t('securite.colDetails')}</p>
                  <p className="break-words text-encre-douce">
                    {entry.afterSummary ?? entry.beforeSummary ?? '—'}
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Vue tableau desktop */}
      <div className="hidden md:block">
        <DataTable
          rows={filteredEntries}
          columns={columns}
          getRowKey={(row) => row.id}
          caption={t('securite.tableCaption')}
          pageSize={8}
          labels={{
            loading: tCommon('table.loading'),
            emptyTitle: t('securite.emptyTitle'),
            emptyText: t('securite.emptyText'),
            paginationLabel: tCommon('table.paginationLabel'),
            previousLabel: tCommon('actions.previous'),
            nextLabel: tCommon('actions.next'),
            pageLabel: (current, total) => tCommon('table.pageOf', { current, total }),
          }}
        />
      </div>

      <ConfirmDialog
        open={pendingRestore !== null}
        titre={t('securite.restoreConfirmTitle')}
        message={t('securite.restoreConfirmMsg')}
        confirmation={t('securite.restoreConfirmBtn')}
        annulation={tCommon('actions.cancel')}
        closeLabel={tCommon('actions.close')}
        danger
        chargement={restoring}
        onClose={() => setPendingRestore(null)}
        onConfirm={() => void confirmRestore()}
      />
    </div>
  );
}
