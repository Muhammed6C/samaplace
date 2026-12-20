import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Handshake, MessageCircle, Phone } from 'lucide-react';
import type {
  Installment,
  Lease,
  Occupant,
  PaymentIntent,
  PromiseToPay,
  Space,
} from '@core/contracts/domain-types';
import type {
  ExecutionContext,
  OccupantLeasePort,
  PaymentPort,
  SetupPort,
} from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  AmountField,
  Badge,
  Button,
  Card,
  DataTable,
  DataTableCount,
  DateField,
  Message,
  Modal,
  SearchField,
  SelectField,
  Skeleton,
  formatMontant,
  type DataTableColumn,
} from '@shared/design-system';
import {
  buildOverdueByOccupant,
  createPromiseToPay,
  listTenantPromises,
  type ArrearsBucket,
  type OccupantArrearsGroup,
} from '../domain/arrears-tracker';

type BucketFilter = 'ALL' | ArrearsBucket;

export interface ProprietaireRetardsPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
  paymentsPort: PaymentPort;
}

export function ProprietaireRetardsPage({
  ctx,
  setupPort,
  leasesPort,
  paymentsPort,
}: ProprietaireRetardsPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [installments, setInstallments] = useState<Installment[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [occupants, setOccupants] = useState<Occupant[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [payments, setPayments] = useState<PaymentIntent[]>([]);
  const [promises, setPromises] = useState<PromiseToPay[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [bucketFilter, setBucketFilter] = useState<BucketFilter>('ALL');
  const [query, setQuery] = useState('');

  const [promiseTarget, setPromiseTarget] = useState<OccupantArrearsGroup | null>(null);
  const [selectedInstallmentId, setSelectedInstallmentId] = useState('');
  const [promisedDate, setPromisedDate] = useState('');
  const [promisedAmount, setPromisedAmount] = useState<number | null>(null);
  const [promiseError, setPromiseError] = useState<string | null>(null);
  const [promiseSaving, setPromiseSaving] = useState(false);

  async function refresh() {
    const [instData, leaseData, occData, spaceData, payData, promData] = await Promise.all([
      leasesPort.listInstallments(ctx),
      leasesPort.listLeases(ctx),
      leasesPort.listOccupants(ctx),
      setupPort.listSpaces(ctx),
      paymentsPort.listPaymentIntents(ctx),
      listTenantPromises(ctx),
    ]);
    setInstallments(instData);
    setLeases(leaseData);
    setOccupants(occData);
    setSpaces(spaceData);
    setPayments(payData);
    setPromises(promData);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void refresh()
      .catch(() => {
        if (active) setError(t('retards.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const groups = useMemo(
    () =>
      buildOverdueByOccupant({
        installments,
        leases,
        occupants,
        spaces,
        payments,
        promises,
      }),
    [installments, leases, occupants, spaces, payments, promises]
  );

  const bucketStats = useMemo(() => {
    const sumAmount = (items: OccupantArrearsGroup[]) =>
      items.reduce((acc, g) => acc + g.totalRemainingFcfa, 0);
    const b07 = groups.filter((g) => g.bucket === '0-7');
    const b830 = groups.filter((g) => g.bucket === '8-30');
    const b30 = groups.filter((g) => g.bucket === '30+');
    return {
      all: { count: groups.length, amount: sumAmount(groups) },
      b07: { count: b07.length, amount: sumAmount(b07) },
      b830: { count: b830.length, amount: sumAmount(b830) },
      b30: { count: b30.length, amount: sumAmount(b30) },
    };
  }, [groups]);

  const verifyingOccupantsCount = useMemo(
    () => groups.filter((g) => g.hasVerifyingPayment).length,
    [groups]
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups.filter((g) => {
      if (bucketFilter !== 'ALL' && g.bucket !== bucketFilter) return false;
      if (!q) return true;
      return `${g.occupantName} ${g.occupantPhone} ${g.spaceCodes.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [groups, bucketFilter, query]);

  function buildWhatsAppHref(group: OccupantArrearsGroup) {
    const digits = group.occupantPhone.replace(/\D/g, '');
    const normalized = digits.length === 9 ? `221${digits}` : digits;
    const message = t('retards.reminderMessage', {
      name: group.occupantName,
      spaces: group.spaceCodes.join(', '),
      amount: formatMontant(group.totalRemainingFcfa),
    });
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  }

  function handleExportCsv() {
    const rows = [
      ['Locataire', 'Telephone', 'Locaux', 'RetardMaxJours', 'Echeances', 'ResteDuFCFA'],
      ...filteredGroups.map((g) => [
        `"${g.occupantName.replace(/"/g, '""')}"`,
        `"${g.occupantPhone.replace(/"/g, '""')}"`,
        `"${g.spaceCodes.join(' / ').replace(/"/g, '""')}"`,
        String(g.maxDaysLate),
        String(g.installments.length),
        String(g.totalRemainingFcfa),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `samaplace-retards-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function openPromiseModal(group: OccupantArrearsGroup) {
    const firstInst = group.installments[0];
    setPromiseTarget(group);
    setSelectedInstallmentId(firstInst?.installment.id ?? '');
    setPromisedAmount(firstInst?.remainingFcfa ?? group.totalRemainingFcfa);
    const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
    setPromisedDate(nextWeek);
    setPromiseError(null);
  }

  async function handleSavePromise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!promiseTarget) return;
    setPromiseError(null);

    if (promisedAmount === null || promisedAmount <= 0) {
      setPromiseError(t('retards.modalAmountRequired'));
      return;
    }
    if (!promisedDate) {
      setPromiseError(t('retards.modalDateRequired'));
      return;
    }

    setPromiseSaving(true);
    try {
      await createPromiseToPay(ctx, {
        installmentId: selectedInstallmentId,
        promisedAmountFcfa: promisedAmount,
        promisedDate,
      });
      await refresh();
      setPromiseTarget(null);
      setNotice(t('retards.promiseSaved'));
    } catch (reason) {
      setPromiseError(reason instanceof Error ? reason.message : t('retards.promiseError'));
    } finally {
      setPromiseSaving(false);
    }
  }

  const columns = useMemo<DataTableColumn<OccupantArrearsGroup>[]>(
    () => [
      {
        key: 'occupant',
        header: t('retards.colOccupant'),
        mobileRole: 'title',
        sortValue: (row) => row.occupantName,
        render: (row) => (
          <div>
            <p className="font-bold text-primaire">{row.occupantName}</p>
            <p className="text-aide text-encre-douce">
              {row.spaceCodes.join(', ')}
              {row.occupantPhone ? ` · ${row.occupantPhone}` : ''}
            </p>
          </div>
        ),
      },
      {
        key: 'delay',
        header: t('retards.colDelay'),
        sortValue: (row) => row.maxDaysLate,
        render: (row) => (
          <div>
            <p className="font-bold text-encre">
              {t('retards.daysLateLabel', { days: row.maxDaysLate })}
            </p>
            <p className="text-aide text-encre-douce">
              {t('retards.overdueCountLabel', { count: row.overdueCount })}
            </p>
          </div>
        ),
      },
      {
        key: 'totalDue',
        header: t('retards.colTotalDue'),
        align: 'right',
        mobileRole: 'amount',
        sortValue: (row) => row.totalRemainingFcfa,
        render: (row) => (
          <span className="font-extrabold text-alerte">
            {formatMontant(row.totalRemainingFcfa)}
          </span>
        ),
      },
      {
        key: 'status',
        header: t('retards.colStatus'),
        render: (row) => {
          if (row.hasVerifyingPayment) {
            return <Badge statut="attente">{t('retards.verifyingBadge')}</Badge>;
          }
          if (row.activePromise) {
            return (
              <Badge statut="nouveau">
                {t('retards.promiseBadge', {
                  amount: formatMontant(row.activePromise.promisedAmountFcfa),
                  date: formatLocalizedDate(
                    row.activePromise.promisedDate,
                    { dateStyle: 'short' },
                    activeLocale
                  ),
                })}
              </Badge>
            );
          }
          return <Badge statut="retard">{t('retards.overdueBadge')}</Badge>;
        },
      },
      {
        key: 'action',
        header: t('retards.colAction'),
        mobileRole: 'action',
        render: (row) => (
          <div className="flex items-center gap-2">
            <a
              href={buildWhatsAppHref(row)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('retards.whatsappRemind')}
              title={t('retards.whatsappRemind')}
              className={`inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100 ${
                row.hasVerifyingPayment ? 'pointer-events-none opacity-40' : ''
              }`}
            >
              <MessageCircle size={18} aria-hidden="true" />
            </a>
            <a
              href={`tel:${row.occupantPhone.replace(/\s+/g, '')}`}
              aria-label={t('retards.callOccupant')}
              title={t('retards.callOccupant')}
              className="inline-flex size-11 items-center justify-center rounded-bouton bg-glace-50 text-primaire transition hover:bg-accent-doux"
            >
              <Phone size={18} aria-hidden="true" />
            </a>
            <button
              type="button"
              disabled={row.hasVerifyingPayment}
              aria-label={t('retards.promiseButton')}
              title={t('retards.promiseButton')}
              onClick={() => openPromiseModal(row)}
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-bouton bg-accent-doux px-3 text-bouton-compact font-bold text-primaire transition hover:bg-ciel-200 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
            >
              <Handshake size={18} className="shrink-0" aria-hidden="true" />
              <span>{t('retards.promiseButton')}</span>
            </button>
          </div>
        ),
      },
    ],
    [t, activeLocale]
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('retards.loading')}</p>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} forme="carte" className="h-28" />
          ))}
        </div>
        <Skeleton forme="carte" className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-carte border border-bordure bg-carte p-5 shadow-carte sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-titre-1 font-extrabold text-primaire">{t('retards.title')}</h1>
          <p className="mt-1 max-w-2xl text-corps text-encre-douce">{t('retards.subtitle')}</p>
        </div>
        {filteredGroups.length > 0 && (
          <button
            type="button"
            aria-label={t('retards.exportCsv')}
            title={t('retards.exportCsv')}
            onClick={handleExportCsv}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
          >
            <Download size={18} aria-hidden="true" />
          </button>
        )}
      </header>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      {verifyingOccupantsCount > 0 && (
        <Message
          ton="attente"
          titre={t('retards.verifyingAlertTitle', { count: verifyingOccupantsCount })}
        >
          {t('retards.verifyingAlertBody')}
        </Message>
      )}

      {/* 4 cartes d'ancienneté cliquables */}
      <section aria-label={t('retards.title')} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { key: 'ALL' as BucketFilter, label: t('retards.bucketAll'), stat: bucketStats.all, tone: 'text-primaire' },
          { key: '0-7' as BucketFilter, label: t('retards.bucket0_7'), stat: bucketStats.b07, tone: 'text-primaire' },
          { key: '8-30' as BucketFilter, label: t('retards.bucket8_30'), stat: bucketStats.b830, tone: 'text-attente' },
          { key: '30+' as BucketFilter, label: t('retards.bucket30Plus'), stat: bucketStats.b30, tone: 'text-alerte' },
        ].map((item) => {
          const active = bucketFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => setBucketFilter(item.key)}
              className={`rounded-carte border bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 ${
                active ? 'border-primaire ring-2 ring-accent-doux' : 'border-bordure'
              }`}
            >
              <p className="text-aide font-medium text-encre-douce">{item.label}</p>
              <p className={`mt-1 text-titre-1 font-extrabold tabular-nums ${item.tone}`}>
                {formatMontant(item.stat.amount)}
              </p>
              <p className="mt-1 text-xs font-semibold text-encre-douce">
                {item.stat.count} {t('retards.occupantUnit')}
              </p>
            </button>
          );
        })}
      </section>

      <Card as="section" className="border border-bordure p-4">
        <SearchField
          libelle={t('retards.searchLabel')}
          placeholder={t('retards.searchPlaceholder')}
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          clearLabel={tCommon('actions.clearSearch')}
        />
      </Card>

      <DataTableCount count={filteredGroups.length} label={t('retards.resultsLabel')} />

      <DataTable
        rows={filteredGroups}
        columns={columns}
        getRowKey={(row) => row.occupantId}
        caption={t('retards.tableCaption')}
        pageSize={8}
        labels={{
          loading: tCommon('table.loading'),
          emptyTitle: t('retards.emptyTitle'),
          emptyText: t('retards.emptyText'),
          errorTitle: tCommon('table.errorTitle'),
          retry: tCommon('actions.retry'),
          paginationLabel: tCommon('table.paginationLabel'),
          previousLabel: tCommon('actions.previous'),
          nextLabel: tCommon('actions.next'),
          pageLabel: (current, total) => tCommon('table.pageOf', { current, total }),
        }}
      />

      {/* Modale d'accord échelonné */}
      <Modal
        open={promiseTarget !== null}
        titre={t('retards.modalTitle', { occupant: promiseTarget?.occupantName ?? '' })}
        closeLabel={tCommon('actions.close')}
        onClose={() => {
          if (!promiseSaving) setPromiseTarget(null);
        }}
      >
        {promiseTarget && (
          <form onSubmit={(event) => void handleSavePromise(event)} className="grid gap-4">
            {promiseError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {promiseError}
              </Message>
            )}

            <SelectField
              libelle={t('retards.modalInstallmentLabel')}
              value={selectedInstallmentId}
              onChange={(event) => {
                const nextId = event.target.value;
                setSelectedInstallmentId(nextId);
                const found = promiseTarget.installments.find((d) => d.installment.id === nextId);
                if (found) setPromisedAmount(found.remainingFcfa);
              }}
              options={promiseTarget.installments.map((d) => ({
                valeur: d.installment.id,
                libelle: `${d.spaceCode} · ${d.installment.periodLabel} (${formatMontant(d.remainingFcfa)})`,
              }))}
            />

            <DateField
              libelle={t('retards.modalDateLabel')}
              minDate={new Date().toISOString().slice(0, 10)}
              required
              value={promisedDate}
              onChange={(event) => setPromisedDate(event.target.value)}
            />

            <AmountField
              libelle={t('retards.modalAmountLabel')}
              valeur={promisedAmount}
              onChange={setPromisedAmount}
              rapides={[
                { libelle: '15k', valeur: 15000 },
                { libelle: '30k', valeur: 30000 },
                { libelle: '50k', valeur: 50000 },
              ]}
            />

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <Button
                type="button"
                variante="secondaire"
                onClick={() => setPromiseTarget(null)}
              >
                {tCommon('actions.cancel')}
              </Button>
              <Button
                type="submit"
                chargement={promiseSaving}
                texteChargement={t('retards.modalSaving')}
              >
                {t('retards.modalSave')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
