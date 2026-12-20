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
          <span className="font-semibold text-encre">
            {row.entityType} · {row.entityId}
          </span>
        ),
      },
      {
        key: 'details',
        header: t('securite.colDetails'),
        render: (row) => (
          <span className="text-aide text-encre-douce">{row.afterSummary ?? row.beforeSummary ?? '—'}</span>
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
      <header className="rounded-carte border border-bordure bg-carte p-5 shadow-carte">
        <h1 className="text-titre-1 font-extrabold text-primaire">{t('securite.title')}</h1>
        <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('securite.subtitle')}</p>
      </header>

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

        <div className="grid gap-4 md:grid-cols-[auto_auto_1fr] md:items-end">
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
          <FileField
            libelle={t('securite.restoreLabel')}
            accept=".json"
            onChange={(event) => void handleFileSelect(event)}
          />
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
