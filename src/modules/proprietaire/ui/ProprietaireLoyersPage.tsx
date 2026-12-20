import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarPlus, Download, SlidersHorizontal } from 'lucide-react';
import type { Installment, Lease, Occupant, Space } from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort, SetupPort } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  AmountField,
  Badge,
  Button,
  Card,
  DataTable,
  DataTableCount,
  Message,
  Modal,
  SearchField,
  SelectField,
  Skeleton,
  TextareaField,
  formatMontant,
  type DataTableColumn,
} from '@shared/design-system';
import { generateAndPersistMonthlyRents } from '../domain/rent-generation';

type StatusFilter = 'ALL' | Installment['status'] | 'OVERDUE_GROUP';

type EnrichedInstallmentRow = {
  installment: Installment;
  occupantName: string;
  occupantPhone: string;
  spaceCode: string;
  remainingFcfa: number;
};

const INSTALLMENT_BADGE: Record<Installment['status'], 'nouveau' | 'attente' | 'retard' | 'paye'> = {
  PENDING: 'nouveau',
  PARTIAL: 'attente',
  OVERDUE: 'retard',
  PAID: 'paye',
};

function currentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function computeRemaining(inst: Installment): number {
  return Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa - inst.paidAmountFcfa);
}

export interface ProprietaireLoyersPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
}

export function ProprietaireLoyersPage({
  ctx,
  setupPort,
  leasesPort,
}: ProprietaireLoyersPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [installments, setInstallments] = useState<Installment[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [occupants, setOccupants] = useState<Occupant[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [targetPeriod, setTargetPeriod] = useState<string>(() => currentMonthValue());
  const [generating, setGenerating] = useState(false);

  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const [adjustTarget, setAdjustTarget] = useState<EnrichedInstallmentRow | null>(null);
  const [adjustType, setAdjustType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [adjustAmount, setAdjustAmount] = useState<number | null>(null);
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustError, setAdjustError] = useState<string | null>(null);
  const [adjustSaving, setAdjustSaving] = useState(false);

  async function refresh() {
    const [instData, leaseData, occData, spaceData] = await Promise.all([
      leasesPort.listInstallments(ctx),
      leasesPort.listLeases(ctx),
      leasesPort.listOccupants(ctx),
      setupPort.listSpaces(ctx),
    ]);
    setInstallments(instData);
    setLeases(leaseData);
    setOccupants(occData);
    setSpaces(spaceData);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void refresh()
      .catch(() => {
        if (active) setError(t('loyers.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const enrichedRows = useMemo<EnrichedInstallmentRow[]>(() => {
    const leaseMap = new Map(leases.map((l) => [l.id, l]));
    const occupantMap = new Map(occupants.map((o) => [o.id, o]));
    const spaceMap = new Map(spaces.map((s) => [s.id, s]));

    return [...installments]
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
      .map((inst) => {
        const lease = leaseMap.get(inst.leaseId);
        const occupant = lease ? occupantMap.get(lease.occupantId) : undefined;
        const space = lease ? spaceMap.get(lease.spaceId) : undefined;
        return {
          installment: inst,
          occupantName: occupant?.fullName ?? inst.leaseId,
          occupantPhone: occupant?.phone ?? '',
          spaceCode: space?.code ?? '—',
          remainingFcfa: computeRemaining(inst),
        };
      });
  }, [installments, leases, occupants, spaces]);

  const periods = useMemo(
    () => Array.from(new Set(installments.map((i) => i.periodLabel))).sort((a, b) => b.localeCompare(a)),
    [installments]
  );

  const counts = useMemo(() => {
    return {
      all: enrichedRows.length,
      pending: enrichedRows.filter((r) => r.installment.status === 'PENDING').length,
      overdue: enrichedRows.filter(
        (r) => r.installment.status === 'OVERDUE' || r.installment.status === 'PARTIAL'
      ).length,
      paid: enrichedRows.filter((r) => r.installment.status === 'PAID').length,
    };
  }, [enrichedRows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedRows.filter((row) => {
      if (periodFilter !== 'ALL' && row.installment.periodLabel !== periodFilter) return false;
      if (statusFilter === 'OVERDUE_GROUP') {
        if (row.installment.status !== 'OVERDUE' && row.installment.status !== 'PARTIAL') return false;
      } else if (statusFilter !== 'ALL' && row.installment.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return `${row.occupantName} ${row.occupantPhone} ${row.spaceCode} ${row.installment.periodLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [enrichedRows, query, periodFilter, statusFilter]);

  const hasFilters = Boolean(query.trim()) || periodFilter !== 'ALL' || statusFilter !== 'ALL';

  function resetFilters() {
    setQuery('');
    setPeriodFilter('ALL');
    setStatusFilter('ALL');
  }

  function handleExportCsv() {
    const rows = [
      ['Locataire', 'Telephone', 'Local', 'Periode', 'Echeance', 'DuFCFA', 'PayeFCFA', 'ResteFCFA', 'Statut'],
      ...filteredRows.map((row) => [
        `"${row.occupantName.replace(/"/g, '""')}"`,
        `"${row.occupantPhone.replace(/"/g, '""')}"`,
        `"${row.spaceCode.replace(/"/g, '""')}"`,
        row.installment.periodLabel,
        row.installment.dueDate,
        String(row.installment.dueAmountFcfa),
        String(row.installment.paidAmountFcfa),
        String(row.remainingFcfa),
        row.installment.status,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `samaplace-loyers-${periodFilter === 'ALL' ? 'tous' : periodFilter}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const plan = await generateAndPersistMonthlyRents(ctx, targetPeriod, setupPort, leasesPort);
      await refresh();
      if (plan.activeLeasesCount === 0) {
        setNotice(t('loyers.generateNoActive'));
      } else {
        setNotice(
          t('loyers.generateResult', {
            created: plan.toCreate.length,
            skipped: plan.skippedCount,
            period: plan.periodLabel,
          })
        );
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('loyers.generateError'));
    } finally {
      setGenerating(false);
    }
  }

  function openAdjustModal(row: EnrichedInstallmentRow) {
    setAdjustTarget(row);
    setAdjustType('CREDIT');
    setAdjustAmount(null);
    setAdjustReason('');
    setAdjustError(null);
  }

  async function handleSaveAdjustment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!adjustTarget) return;
    setAdjustError(null);

    if (adjustAmount === null || adjustAmount <= 0) {
      setAdjustError(t('loyers.amountRequired'));
      return;
    }
    if (!adjustReason.trim()) {
      setAdjustError(t('loyers.reasonRequired'));
      return;
    }

    setAdjustSaving(true);
    try {
      await leasesPort.createAdjustment(ctx, {
        installmentId: adjustTarget.installment.id,
        type: adjustType,
        amountFcfa: adjustAmount,
        reason: adjustReason.trim(),
      });
      await refresh();
      setAdjustTarget(null);
      setNotice(t('loyers.adjustmentSaved'));
    } catch (reason) {
      setAdjustError(reason instanceof Error ? reason.message : t('loyers.adjustmentError'));
    } finally {
      setAdjustSaving(false);
    }
  }

  const columns = useMemo<DataTableColumn<EnrichedInstallmentRow>[]>(
    () => [
      {
        key: 'occupant',
        header: t('loyers.colOccupant'),
        mobileRole: 'title',
        sortValue: (row) => row.occupantName,
        render: (row) => (
          <div>
            <p className="font-bold text-primaire">{row.occupantName}</p>
            <p className="text-aide text-encre-douce">{row.spaceCode}</p>
          </div>
        ),
      },
      {
        key: 'period',
        header: t('loyers.colPeriod'),
        sortValue: (row) => row.installment.dueDate,
        render: (row) => (
          <div>
            <p className="font-semibold text-encre">{row.installment.periodLabel}</p>
            <p className="text-aide text-encre-douce">
              {t('loyers.dueDatePrefix')}{' '}
              {formatLocalizedDate(row.installment.dueDate, { dateStyle: 'medium' }, activeLocale)}
            </p>
          </div>
        ),
      },
      {
        key: 'due',
        header: t('loyers.colDue'),
        align: 'right',
        sortValue: (row) => row.installment.dueAmountFcfa + row.installment.adjustedAmountFcfa,
        render: (row) => {
          const adj = row.installment.adjustedAmountFcfa;
          return (
            <div>
              <p className="font-semibold tabular-nums text-encre">
                {formatMontant(row.installment.dueAmountFcfa)}
              </p>
              {adj !== 0 && (
                <p
                  className={`text-xs font-bold tabular-nums ${
                    adj > 0 ? 'text-alerte' : 'text-succes-texte'
                  }`}
                >
                  {t('loyers.adjustmentPrefix')} {adj > 0 ? `+${formatMontant(adj)}` : `-${formatMontant(Math.abs(adj))}`}
                </p>
              )}
            </div>
          );
        },
      },
      {
        key: 'remaining',
        header: t('loyers.colRemaining'),
        align: 'right',
        mobileRole: 'amount',
        sortValue: (row) => row.remainingFcfa,
        render: (row) => (
          <span className="font-extrabold text-primaire">{formatMontant(row.remainingFcfa)}</span>
        ),
      },
      {
        key: 'status',
        header: t('loyers.colStatus'),
        sortValue: (row) => row.installment.status,
        render: (row) => (
          <Badge statut={INSTALLMENT_BADGE[row.installment.status]}>
            {t(`loyers.statuses.${row.installment.status}`)}
          </Badge>
        ),
      },
      {
        key: 'action',
        header: t('loyers.colAction'),
        mobileRole: 'action',
        render: (row) => (
          <button
            type="button"
            disabled={row.installment.status === 'PAID'}
            aria-label={t('loyers.adjustButton')}
            title={t('loyers.adjustButton')}
            onClick={() => openAdjustModal(row)}
            className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
          >
            <SlidersHorizontal size={20} aria-hidden="true" />
          </button>
        ),
      },
    ],
    [t, activeLocale]
  );

  const previewNextRemaining = adjustTarget
    ? Math.max(
        0,
        adjustTarget.remainingFcfa +
          (adjustAmount ? (adjustType === 'DEBIT' ? adjustAmount : -adjustAmount) : 0)
      )
    : 0;

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('loyers.loading')}</p>
        <Skeleton forme="carte" className="h-32" />
        <Skeleton forme="carte" className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-carte border border-bordure bg-carte p-5 shadow-carte sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-titre-1 font-extrabold text-primaire">{t('loyers.title')}</h1>
          <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('loyers.subtitle')}</p>
        </div>
        {filteredRows.length > 0 && (
          <button
            type="button"
            aria-label={t('loyers.exportCsv')}
            title={t('loyers.exportCsv')}
            onClick={handleExportCsv}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
          >
            <Download size={18} aria-hidden="true" />
          </button>
        )}
      </header>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      {/* Carte de génération automatique sans doublon */}
      <Card as="section" className="border border-bordure p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <CalendarPlus size={22} />
            </span>
            <div>
              <h2 className="text-titre-3 font-bold text-primaire">{t('loyers.generateCardTitle')}</h2>
              <p className="mt-0.5 text-aide text-encre-douce">{t('loyers.generateCardDesc')}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="sp-champ-bloc min-w-[13rem]">
              <label htmlFor="rent-period-input" className="sp-libelle">
                {t('loyers.periodLabel')}
              </label>
              <div className="sp-champ">
                <input
                  id="rent-period-input"
                  type="month"
                  value={targetPeriod}
                  onChange={(event) => setTargetPeriod(event.target.value)}
                />
              </div>
            </div>
            <Button
              icone="plus"
              className="min-h-champ shrink-0 whitespace-nowrap sm:w-auto"
              chargement={generating}
              texteChargement={t('loyers.generatingButton')}
              onClick={() => void handleGenerate()}
            >
              {t('loyers.generateButton')}
            </Button>
          </div>
        </div>
      </Card>

      {/* 4 mini-KPIs cliquables */}
      <section aria-label={t('loyers.tableCaption')} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { key: 'ALL' as StatusFilter, label: t('loyers.summaryAll'), count: counts.all, tone: 'text-primaire' },
          { key: 'PENDING' as StatusFilter, label: t('loyers.summaryPending'), count: counts.pending, tone: 'text-primaire' },
          { key: 'OVERDUE_GROUP' as StatusFilter, label: t('loyers.summaryOverdue'), count: counts.overdue, tone: 'text-alerte' },
          { key: 'PAID' as StatusFilter, label: t('loyers.summaryPaid'), count: counts.paid, tone: 'text-succes-texte' },
        ].map((item) => {
          const active = statusFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(item.key)}
              className={`rounded-carte border bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 ${
                active ? 'border-primaire ring-2 ring-accent-doux' : 'border-bordure'
              }`}
            >
              <p className="text-aide font-medium text-encre-douce">{item.label}</p>
              <p className={`mt-1 text-titre-1 font-extrabold tabular-nums ${item.tone}`}>{item.count}</p>
            </button>
          );
        })}
      </section>

      {/* Filtres */}
      <Card as="section" className="grid gap-4 border border-bordure p-4 md:grid-cols-[minmax(14rem,1fr)_minmax(10rem,0.5fr)_minmax(10rem,0.5fr)_auto] md:items-end">
        <SearchField
          libelle={t('loyers.searchLabel')}
          placeholder={t('loyers.searchPlaceholder')}
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          clearLabel={tCommon('actions.clearSearch')}
        />
        <SelectField
          libelle={t('loyers.filterPeriod')}
          value={periodFilter}
          onChange={(event) => setPeriodFilter(event.target.value)}
          options={[
            { valeur: 'ALL', libelle: t('loyers.allPeriods') },
            ...periods.map((p) => ({ valeur: p, libelle: p })),
          ]}
        />
        <SelectField
          libelle={t('loyers.filterStatus')}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          options={[
            { valeur: 'ALL', libelle: t('loyers.allStatuses') },
            { valeur: 'PENDING', libelle: t('loyers.statuses.PENDING') },
            { valeur: 'OVERDUE_GROUP', libelle: t('loyers.summaryOverdue') },
            { valeur: 'PAID', libelle: t('loyers.statuses.PAID') },
          ]}
        />
        {hasFilters && (
          <Button taille="compact" variante="discret" onClick={resetFilters}>
            {t('loyers.resetFilters')}
          </Button>
        )}
      </Card>

      <DataTableCount count={filteredRows.length} label={t('loyers.resultsLabel')} />

      <DataTable
        rows={filteredRows}
        columns={columns}
        getRowKey={(row) => row.installment.id}
        caption={t('loyers.tableCaption')}
        pageSize={8}
        labels={{
          loading: tCommon('table.loading'),
          emptyTitle: t('loyers.emptyTitle'),
          emptyText: t('loyers.emptyText'),
          errorTitle: tCommon('table.errorTitle'),
          retry: tCommon('actions.retry'),
          paginationLabel: tCommon('table.paginationLabel'),
          previousLabel: tCommon('actions.previous'),
          nextLabel: tCommon('actions.next'),
          pageLabel: (current, total) => tCommon('table.pageOf', { current, total }),
        }}
        emptyAction={
          hasFilters ? (
            <Button taille="compact" variante="secondaire" onClick={resetFilters}>
              {t('loyers.resetFilters')}
            </Button>
          ) : undefined
        }
      />

      {/* Modale d'ajustement motivé (réduction ou pénalité) */}
      <Modal
        open={adjustTarget !== null}
        titre={t('loyers.modalTitle', { period: adjustTarget?.installment.periodLabel ?? '' })}
        closeLabel={tCommon('actions.close')}
        onClose={() => {
          if (!adjustSaving) setAdjustTarget(null);
        }}
      >
        {adjustTarget && (
          <form onSubmit={(event) => void handleSaveAdjustment(event)} className="grid gap-4">
            {/* Carte résumé occupant */}
            <div className="flex items-center justify-between gap-3 rounded-carte border border-bordure bg-glace-50 p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primaire text-xs font-bold text-sur-primaire">
                  {adjustTarget.occupantName.split(/\s+/).slice(0, 2).map((p) => p[0] ?? '').join('').toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-corps-fort font-bold text-encre">{adjustTarget.occupantName}</p>
                  <p className="text-xs font-semibold text-encre-douce">{adjustTarget.spaceCode}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-encre-douce">{t('loyers.previewCurrent')}</p>
                <p className="text-corps-fort font-extrabold tabular-nums text-primaire">
                  {formatMontant(adjustTarget.remainingFcfa)}
                </p>
              </div>
            </div>

            {adjustError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {adjustError}
              </Message>
            )}

            {/* Boutons tactiles − / + */}
            <div className="space-y-2">
              <p className="sp-libelle">{t('loyers.typeLabel')}</p>
              <div className="grid grid-cols-2 gap-3">
                {(['CREDIT', 'DEBIT'] as const).map((kind) => {
                  const active = adjustType === kind;
                  const label = kind === 'CREDIT' ? t('loyers.typeCredit') : t('loyers.typeDebit');
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-label={label}
                      title={label}
                      aria-pressed={active}
                      onClick={() => setAdjustType(kind)}
                      className={`flex min-h-14 items-center justify-center rounded-bouton border-2 px-3 text-titre-1 font-extrabold transition ${
                        active
                          ? kind === 'CREDIT'
                            ? 'border-succes-texte bg-succes-doux text-succes-texte shadow-carte'
                            : 'border-alerte bg-alerte-doux text-alerte shadow-carte'
                          : 'border-bordure bg-carte text-encre-douce hover:border-primaire/40'
                      }`}
                    >
                      {kind === 'CREDIT' ? '−' : '+'}
                    </button>
                  );
                })}
              </div>
            </div>

            <AmountField
              libelle={t('loyers.amountLabel')}
              valeur={adjustAmount}
              onChange={setAdjustAmount}
              rapides={[
                { libelle: '5k', valeur: 5000 },
                { libelle: '10k', valeur: 10000 },
                { libelle: '20k', valeur: 20000 },
              ]}
            />

            <div className="space-y-2">
              <TextareaField
                libelle={t('loyers.reasonLabel')}
                placeholder={t('loyers.reasonPlaceholder')}
                required
                rows={2}
                value={adjustReason}
                onChange={(event) => setAdjustReason(event.target.value)}
              />
              <div className="sp-puces">
                {(adjustType === 'CREDIT'
                  ? ['Geste commercial', 'Travaux local', 'Accord amiable']
                  : ['Retard paiement', 'Frais impayé', 'Dégradation']
                ).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={adjustReason === preset}
                    onClick={() => setAdjustReason(preset)}
                    className="sp-puce"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Aperçu en direct style Wave */}
            <div className="rounded-carte bg-primaire p-4 text-sur-primaire shadow-carte">
              <div className="flex items-center justify-between gap-2 text-aide text-sur-primaire/80">
                <span>{t('loyers.previewCurrent')}</span>
                <span className="font-bold tabular-nums">{formatMontant(adjustTarget.remainingFcfa)}</span>
              </div>
              {adjustAmount && adjustAmount > 0 && (
                <div className="mt-1 flex items-center justify-between gap-2 text-aide text-sur-primaire/90">
                  <span>{adjustType === 'CREDIT' ? '−' : '+'}</span>
                  <span className="font-bold tabular-nums">
                    {adjustType === 'CREDIT' ? '− ' : '+ '}
                    {formatMontant(adjustAmount)}
                  </span>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-carte/20 pt-2 text-corps-fort font-extrabold">
                <span>{t('loyers.previewNext')}</span>
                <span className="text-titre-3 tabular-nums">{formatMontant(previewNextRemaining)}</span>
              </div>
            </div>

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <Button
                type="button"
                variante="secondaire"
                onClick={() => setAdjustTarget(null)}
              >
                {tCommon('actions.cancel')}
              </Button>
              <Button
                type="submit"
                chargement={adjustSaving}
                texteChargement={t('loyers.savingAdjustment')}
              >
                {t('loyers.saveAdjustment')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
