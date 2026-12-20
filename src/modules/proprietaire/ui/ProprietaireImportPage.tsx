import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileSpreadsheet, X } from 'lucide-react';
import type { Space, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import {
  Badge,
  Button,
  Card,
  DataTable,
  FileField,
  Message,
  SelectField,
  Skeleton,
  formatMontant,
  type DataTableColumn,
} from '@shared/design-system';
import {
  SAMPLE_SPACES_CSV,
  parseSpacesCsvPreview,
  type ParsedSpacePreviewRow,
} from '../domain/csv-import';

export interface ProprietaireImportPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
}

export function ProprietaireImportPage({ ctx, setupPort }: ProprietaireImportPageProps) {
  const { t } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');

  const [zones, setZones] = useState<Zone[]>([]);
  const [existingSpaces, setExistingSpaces] = useState<Space[]>([]);
  const [defaultZoneId, setDefaultZoneId] = useState('');
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    const [z, s] = await Promise.all([setupPort.listZones(ctx), setupPort.listSpaces(ctx)]);
    setZones(z);
    setExistingSpaces(s);
    if (!defaultZoneId && z[0]) setDefaultZoneId(z[0].id);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    void refresh()
      .catch(() => {
        if (active) setError(t('import.importError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const previewRows = useMemo(() => {
    if (!rawText) return [];
    return parseSpacesCsvPreview({
      text: rawText,
      zones,
      existingSpaces,
      defaultZoneId,
    });
  }, [rawText, zones, existingSpaces, defaultZoneId]);

  const stats = useMemo(() => {
    const valid = previewRows.filter((r) => r.status === 'VALID');
    const duplicates = previewRows.filter((r) => r.status === 'DUPLICATE');
    const errors = previewRows.filter((r) => r.status === 'ERROR');
    return { valid, duplicates, errors };
  }, [previewRows]);

  function handleDownloadSample() {
    const blob = new Blob([SAMPLE_SPACES_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'modele-locaux-samaplace.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);
    const text = await file.text();
    setRawText(text);
  }

  async function handleImportValid() {
    if (stats.valid.length === 0) return;
    setImporting(true);
    setError(null);
    setNotice(null);
    try {
      const payload: Array<Omit<Space, 'id' | 'tenant_id'>> = stats.valid.map((row) => ({
        zoneId: row.zoneId ?? defaultZoneId,
        code: row.code,
        category: row.category,
        monthlyRentFcfa: row.monthlyRentFcfa ?? 0,
        occupancyStatus: row.occupancyStatus,
      }));
      const res = await setupPort.importSpacesBatch(ctx, payload);
      await refresh();
      setNotice(t('import.importSuccess', { count: res.importedCount }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('import.importError'));
    } finally {
      setImporting(false);
    }
  }

  const columns = useMemo<DataTableColumn<ParsedSpacePreviewRow>[]>(
    () => [
      {
        key: 'row',
        header: t('import.colRow'),
        render: (row) => <span className="font-semibold text-encre-douce">#{row.rowNumber}</span>,
      },
      {
        key: 'code',
        header: t('import.colCode'),
        mobileRole: 'title',
        render: (row) => (
          <div>
            <p className="font-bold text-primaire">{row.code || '—'}</p>
            <p className="text-aide text-encre-douce">{row.category || '—'}</p>
          </div>
        ),
      },
      {
        key: 'zone',
        header: t('import.colZone'),
        render: (row) => row.zoneName,
      },
      {
        key: 'rent',
        header: t('import.colRent'),
        align: 'right',
        mobileRole: 'amount',
        render: (row) =>
          row.monthlyRentFcfa !== null ? formatMontant(row.monthlyRentFcfa) : row.rentRaw || '—',
      },
      {
        key: 'status',
        header: t('import.colStatus'),
        render: (row) => (
          <div className="space-y-1">
            <Badge
              statut={
                row.status === 'VALID' ? 'paye' : row.status === 'DUPLICATE' ? 'attente' : 'retard'
              }
            >
              {row.status === 'VALID'
                ? t('import.statusValid')
                : row.status === 'DUPLICATE'
                  ? t('import.statusDuplicate')
                  : t('import.statusError')}
            </Badge>
            {row.errorMessage && <p className="text-xs text-alerte">{row.errorMessage}</p>}
          </div>
        ),
      },
    ],
    [t]
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('import.loading')}</p>
        <Skeleton forme="carte" className="h-48" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-carte border border-bordure bg-carte p-5 shadow-carte sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-titre-1 font-extrabold text-primaire">{t('import.title')}</h1>
          <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('import.subtitle')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={t('import.loadSample')}
            title={t('import.loadSample')}
            onClick={() => {
              setError(null);
              setNotice(null);
              setRawText(SAMPLE_SPACES_CSV);
            }}
            className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
          >
            <FileSpreadsheet size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('import.downloadSample')}
            title={t('import.downloadSample')}
            onClick={handleDownloadSample}
            className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
          >
            <Download size={18} aria-hidden="true" />
          </button>
          {rawText && (
            <button
              type="button"
              aria-label={t('import.clearPreview')}
              title={t('import.clearPreview')}
              onClick={() => {
                setRawText('');
                setError(null);
                setNotice(null);
              }}
              className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}
      {zones.length === 0 && <Message ton="attente" titre={t('import.noZoneWarning')} />}

      <Card as="section" className="grid gap-4 border border-bordure p-5 md:grid-cols-2 md:items-start">
        <FileField
          libelle={t('import.chooseFile')}
          accept=".csv,.txt"
          onChange={(event) => void handleFileChange(event)}
        />
        <SelectField
          libelle={t('import.defaultZoneLabel')}
          value={defaultZoneId}
          onChange={(event) => setDefaultZoneId(event.target.value)}
          options={zones.map((z) => ({ valeur: z.id, libelle: z.name }))}
        />
      </Card>

      {previewRows.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="border border-bordure p-4">
              <p className="text-aide font-medium text-encre-douce">{t('import.validCount')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-succes-texte">
                {stats.valid.length}
              </p>
            </Card>
            <Card className="border border-bordure p-4">
              <p className="text-aide font-medium text-encre-douce">{t('import.duplicateCount')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-attente">
                {stats.duplicates.length}
              </p>
            </Card>
            <Card className="border border-bordure p-4">
              <p className="text-aide font-medium text-encre-douce">{t('import.errorCount')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-alerte">
                {stats.errors.length}
              </p>
            </Card>
          </div>

          <DataTable
            rows={previewRows}
            columns={columns}
            getRowKey={(row) => String(row.rowNumber)}
            caption={t('import.title')}
            pageSize={8}
            labels={{
              loading: tCommon('table.loading'),
              emptyTitle: t('import.emptyTitle'),
              emptyText: t('import.emptyText'),
              paginationLabel: tCommon('table.paginationLabel'),
              previousLabel: tCommon('actions.previous'),
              nextLabel: tCommon('actions.next'),
              pageLabel: (current, total) => tCommon('table.pageOf', { current, total }),
            }}
          />

          <div className="flex justify-end">
            <Button
              disabled={stats.valid.length === 0 || zones.length === 0}
              chargement={importing}
              texteChargement={t('import.importingButton')}
              onClick={() => void handleImportValid()}
            >
              <FileSpreadsheet size={18} aria-hidden="true" />
              <span>{t('import.importButton', { count: stats.valid.length })}</span>
            </Button>
          </div>
        </>
      )}

      {previewRows.length === 0 && (
        <Card className="border border-bordure p-5">
          <DataTable
            rows={[]}
            columns={columns}
            getRowKey={(r) => String(r.rowNumber)}
            caption={t('import.title')}
            labels={{
              emptyTitle: t('import.emptyTitle'),
              emptyText: t('import.emptyText'),
            }}
          />
        </Card>
      )}
    </div>
  );
}
