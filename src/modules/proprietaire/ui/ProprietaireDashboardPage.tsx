import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  MapPin,
  Receipt,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  BillingRule,
  Incident,
  Installment,
  Lease,
  Occupant,
  PaymentIntent,
  PayoutConfiguration,
  Site,
  Space,
  TeamMember,
  Zone,
} from '@core/contracts/domain-types';
import type {
  AuditPort,
  ExecutionContext,
  IncidentPort,
  OccupantLeasePort,
  PaymentPort,
  SetupPort,
} from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  Badge,
  Button,
  Card,
  Message,
  Modal,
  Skeleton,
  formatMontant,
} from '@shared/design-system';
import { buildProprietaireDemoSnapshot } from '../domain/demo-dashboard-snapshot';

export type DashboardTargetSection =
  | 'biens'
  | 'regles'
  | 'loyers'
  | 'retards'
  | 'encaissement'
  | 'import'
  | 'securite';

export interface ProprietaireDashboardPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
  paymentsPort: PaymentPort;
  incidentsPort: IncidentPort;
  auditPort: AuditPort;
  onNavigate: (section: DashboardTargetSection) => void;
}

type DashboardSnapshot = {
  sites: Site[];
  zones: Zone[];
  spaces: Space[];
  billingRule: BillingRule | null;
  payout: PayoutConfiguration | null;
  team: TeamMember[];
  leases: Lease[];
  occupants: Occupant[];
  installments: Installment[];
  payments: PaymentIntent[];
  incidents: Incident[];
};

type SiteChartDatum = {
  name: string;
  expected: number;
  collected: number;
  arrears: number;
};

type OccupancyChartDatum = {
  key: 'occupied' | 'available' | 'maintenance';
  label: string;
  value: number;
  color: string;
};

type EnrichedIncident = Incident & { spaceCode: string; siteId: string };

const SAMAPLACE_COLORS = {
  primary: '#0B3D91',
  primarySoft: '#DCEBFF',
  mint: '#5AD3B5',
  mintDark: '#126B58',
  coral: '#B91C1C',
  amber: '#D97706',
  slate: '#64748B',
  grid: '#E2E8F0',
};

const INCIDENT_CATEGORY_COLORS: Record<Incident['category'], string> = {
  INFRASTRUCTURE: '#0B3D91',
  SECURITY: '#5AD3B5',
  CLEANING: '#D97706',
  DISPUTE: '#64748B',
};

const INCIDENT_CATEGORY_ICONS: Record<Incident['category'], typeof Wrench> = {
  INFRASTRUCTURE: Wrench,
  SECURITY: ShieldAlert,
  CLEANING: Sparkles,
  DISPUTE: AlertTriangle,
};

function remainingAmount(inst: Installment): number {
  return Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa - inst.paidAmountFcfa);
}

function formatCompactAxisFcfa(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

function SiteTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-carte border border-bordure bg-carte p-3 shadow-carte">
      <p className="mb-2 text-aide font-bold text-primaire">{label}</p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={entry.name} className="flex items-center justify-between gap-4 text-aide">
            <span className="flex items-center gap-2 text-encre-douce">
              <span
                className="inline-block size-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-bold tabular-nums text-encre">
              {formatMontant(Number(entry.value ?? 0))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OccupancyTooltip({
  active,
  payload,
  unitLabel,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; payload?: OccupancyChartDatum }>;
  unitLabel: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="rounded-carte border border-bordure bg-carte px-3 py-2 shadow-carte">
      <p className="text-aide font-bold text-encre">
        {item?.payload?.label ?? item?.name} :{' '}
        <span className="text-primaire">
          {item?.value ?? 0} {unitLabel}
        </span>
      </p>
    </div>
  );
}

export function ProprietaireDashboardPage({
  ctx,
  setupPort,
  leasesPort,
  paymentsPort,
  incidentsPort,
  onNavigate,
}: ProprietaireDashboardPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [realSnapshot, setRealSnapshot] = useState<DashboardSnapshot | null>(null);
  const [demoSnapshot, setDemoSnapshot] = useState<DashboardSnapshot>(() =>
    buildProprietaireDemoSnapshot(ctx.tenantId ?? 'tenant_demo')
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('ALL');
  const [chartMode, setChartMode] = useState<'period' | 'site'>('period');
  const [incidentStatusFilter, setIncidentStatusFilter] = useState<'ALL' | Incident['status']>('ALL');
  const [incidentCategoryFilter, setIncidentCategoryFilter] = useState<'ALL' | Incident['category']>('ALL');
  const [selectedIncident, setSelectedIncident] = useState<EnrichedIncident | null>(null);
  const [updatingIncident, setUpdatingIncident] = useState(false);
  const [incidentNotice, setIncidentNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    setDemoSnapshot(buildProprietaireDemoSnapshot(ctx.tenantId ?? 'tenant_demo'));

    void Promise.all([
      setupPort.listSites(ctx),
      setupPort.listZones(ctx),
      setupPort.listSpaces(ctx),
      setupPort.getBillingRule(ctx),
      setupPort.getPayoutConfiguration(ctx),
      setupPort.listTeamMembers(ctx),
      leasesPort.listLeases(ctx),
      leasesPort.listOccupants(ctx),
      leasesPort.listInstallments(ctx),
      paymentsPort.listPaymentIntents(ctx),
      incidentsPort.listIncidents(ctx),
    ])
      .then(
        ([
          sites,
          zones,
          spaces,
          billingRule,
          payout,
          team,
          leases,
          occupants,
          installments,
          payments,
          incidents,
        ]) => {
          if (!active) return;
          setRealSnapshot({
            sites,
            zones,
            spaces,
            billingRule,
            payout,
            team,
            leases,
            occupants,
            installments,
            payments,
            incidents,
          });
        }
      )
      .catch(() => {
        if (active) setError(t('dashboard.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const snapshot = demoSnapshot ?? realSnapshot;

  const metrics = useMemo(() => {
    if (!snapshot) return null;

    const zoneToSite = new Map(snapshot.zones.map((z) => [z.id, z.siteId]));
    const spaceToSite = new Map(
      snapshot.spaces.map((s) => [s.id, zoneToSite.get(s.zoneId) ?? ''])
    );
    const spaceCodeMap = new Map(snapshot.spaces.map((s) => [s.id, s.code]));
    const leaseToSite = new Map(
      snapshot.leases.map((l) => [l.id, spaceToSite.get(l.spaceId) ?? ''])
    );

    const filteredSpaces =
      selectedSiteId === 'ALL'
        ? snapshot.spaces
        : snapshot.spaces.filter((s) => spaceToSite.get(s.id) === selectedSiteId);

    const filteredInstallments =
      selectedSiteId === 'ALL'
        ? snapshot.installments
        : snapshot.installments.filter((i) => leaseToSite.get(i.leaseId) === selectedSiteId);

    const filteredInstallmentIds = new Set(filteredInstallments.map((i) => i.id));
    const filteredPayments = snapshot.payments.filter((p) =>
      filteredInstallmentIds.has(p.installmentId)
    );

    const totalSpaces = filteredSpaces.length;
    const occupiedSpaces = filteredSpaces.filter((s) => s.occupancyStatus === 'OCCUPIED').length;
    const availableSpaces = filteredSpaces.filter((s) => s.occupancyStatus === 'AVAILABLE').length;
    const maintenanceSpaces = filteredSpaces.filter(
      (s) => s.occupancyStatus === 'MAINTENANCE'
    ).length;
    const occupancyRate = totalSpaces > 0 ? Math.round((occupiedSpaces / totalSpaces) * 100) : 0;

    const totalDueFcfa = filteredInstallments.reduce(
      (sum, i) => sum + Math.max(0, i.dueAmountFcfa + i.adjustedAmountFcfa),
      0
    );
    const totalCollectedFcfa = filteredInstallments.reduce((sum, i) => sum + i.paidAmountFcfa, 0);
    const collectionRate =
      totalDueFcfa > 0 ? Math.min(100, Math.round((totalCollectedFcfa / totalDueFcfa) * 100)) : 0;

    const overdueInstallments = filteredInstallments.filter(
      (i) => (i.status === 'OVERDUE' || i.status === 'PARTIAL') && remainingAmount(i) > 0
    );
    const totalArrearsFcfa = overdueInstallments.reduce((sum, i) => sum + remainingAmount(i), 0);
    const verifyingPayments = filteredPayments.filter((p) => p.status === 'PENDING_24H');

    const siteChartMap = new Map<string, SiteChartDatum>();
    for (const site of snapshot.sites) {
      if (selectedSiteId === 'ALL' || site.id === selectedSiteId) {
        siteChartMap.set(site.id, { name: site.name, expected: 0, collected: 0, arrears: 0 });
      }
    }
    for (const inst of filteredInstallments) {
      const siteId = leaseToSite.get(inst.leaseId);
      const entry = siteId ? siteChartMap.get(siteId) : undefined;
      if (!entry) continue;
      entry.expected += Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa);
      entry.collected += inst.paidAmountFcfa;
      if (inst.status === 'OVERDUE' || inst.status === 'PARTIAL') {
        entry.arrears += remainingAmount(inst);
      }
    }
    const siteChartData = [...siteChartMap.values()];

    const periodChartMap = new Map<string, SiteChartDatum>();
    for (const inst of filteredInstallments) {
      const key = inst.periodLabel || inst.dueDate.slice(0, 7);
      const current = periodChartMap.get(key) ?? {
        name: key,
        expected: 0,
        collected: 0,
        arrears: 0,
      };
      current.expected += Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa);
      current.collected += inst.paidAmountFcfa;
      if (inst.status === 'OVERDUE' || inst.status === 'PARTIAL') {
        current.arrears += remainingAmount(inst);
      }
      periodChartMap.set(key, current);
    }
    const periodChartData = [...periodChartMap.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    );

    const occupancyChartData: OccupancyChartDatum[] = [
      {
        key: 'occupied',
        label: t('properties.occupiedPlural'),
        value: occupiedSpaces,
        color: SAMAPLACE_COLORS.primary,
      },
      {
        key: 'available',
        label: t('properties.availablePlural'),
        value: availableSpaces,
        color: SAMAPLACE_COLORS.mint,
      },
      {
        key: 'maintenance',
        label: t('properties.maintenancePlural'),
        value: maintenanceSpaces,
        color: SAMAPLACE_COLORS.amber,
      },
    ];

    const siteIncidents =
      selectedSiteId === 'ALL'
        ? snapshot.incidents
        : snapshot.incidents.filter((inc) => spaceToSite.get(inc.spaceId) === selectedSiteId);

    const incidentsOpen = siteIncidents.filter((i) => i.status === 'OPEN').length;
    const incidentsInProgress = siteIncidents.filter((i) => i.status === 'IN_PROGRESS').length;
    const incidentsResolved = siteIncidents.filter((i) => i.status === 'RESOLVED').length;
    const incidentsTotal = siteIncidents.length;
    const incidentsResolutionRate =
      incidentsTotal > 0 ? Math.round((incidentsResolved / incidentsTotal) * 1000) / 10 : 100;

    const incidentCategoryData = (
      ['INFRASTRUCTURE', 'SECURITY', 'CLEANING', 'DISPUTE'] as const
    ).map((category) => {
      const count = siteIncidents.filter((i) => i.category === category).length;
      const percent = incidentsTotal > 0 ? Math.round((count / incidentsTotal) * 100) : 0;
      return {
        category,
        label: t(`dashboard.incidentCategories.${category}`),
        count,
        percent,
        color: INCIDENT_CATEGORY_COLORS[category],
      };
    });

    const filteredIncidents = [...siteIncidents]
      .filter((inc) => incidentStatusFilter === 'ALL' || inc.status === incidentStatusFilter)
      .filter((inc) => incidentCategoryFilter === 'ALL' || inc.category === incidentCategoryFilter)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5)
      .map((inc) => ({
        ...inc,
        spaceCode: spaceCodeMap.get(inc.spaceId) ?? inc.spaceId,
        siteId: spaceToSite.get(inc.spaceId) ?? '',
      }));

    return {
      totalSpaces,
      occupiedSpaces,
      availableSpaces,
      maintenanceSpaces,
      occupancyRate,
      installmentsCount: filteredInstallments.length,
      totalDueFcfa,
      totalCollectedFcfa,
      collectionRate,
      totalArrearsFcfa,
      verifyingCount: verifyingPayments.length,
      siteChartData,
      periodChartData,
      occupancyChartData,
      incidentsOpen,
      incidentsInProgress,
      incidentsResolved,
      incidentsTotal,
      incidentsResolutionRate,
      incidentCategoryData,
      filteredIncidents,
    };
  }, [snapshot, selectedSiteId, incidentStatusFilter, incidentCategoryFilter, t]);

  async function handleUpdateIncidentStatus(nextStatus: Incident['status']) {
    if (!selectedIncident || !snapshot) return;
    setUpdatingIncident(true);
    setIncidentNotice(null);
    try {
      setDemoSnapshot({
        ...demoSnapshot,
        incidents: demoSnapshot.incidents.map((inc) =>
          inc.id === selectedIncident.id ? { ...inc, status: nextStatus } : inc
        ),
      });
      setSelectedIncident({ ...selectedIncident, status: nextStatus });
      setIncidentNotice(t('dashboard.incidentUpdated'));
    } catch {
      setError(t('dashboard.incidentUpdateError'));
    } finally {
      setUpdatingIncident(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('dashboard.loading')}</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <Skeleton key={idx} forme="carte" className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton forme="carte" className="h-64" />
          <Skeleton forme="carte" className="h-64" />
        </div>
      </div>
    );
  }

  if (error || !metrics || !snapshot) {
    return (
      <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
        {error ?? t('dashboard.loadError')}
      </Message>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête + Filtres site interactifs */}
      <header className="flex flex-col gap-4 rounded-carte border border-bordure bg-carte p-5 shadow-carte sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-titre-1 font-extrabold text-primaire">{t('dashboard.title')}</h1>
          <p className="mt-1 text-corps text-encre-douce">{t('dashboard.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button taille="compact" variante="secondaire" icone="biens" onClick={() => onNavigate('biens')}>
            {t('workspace.sections.biens')}
          </Button>
          <Button taille="compact" icone="plus" onClick={() => onNavigate('loyers')}>
            {t('workspace.sections.loyers')}
          </Button>
        </div>
      </header>

      {snapshot.sites.length > 0 && (
        <div
          role="group"
          aria-label={t('dashboard.filterBySiteAria')}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedSiteId === 'ALL'}
            onClick={() => setSelectedSiteId('ALL')}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-aide font-bold transition ${
              selectedSiteId === 'ALL'
                ? 'border-primaire bg-primaire text-sur-primaire shadow-carte'
                : 'border-bordure bg-carte text-encre-douce hover:border-primaire hover:text-primaire'
            }`}
          >
            {t('dashboard.filterAllSites')}
          </button>
          {snapshot.sites.map((site) => {
            const active = selectedSiteId === site.id;
            return (
              <button
                key={site.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSiteId(site.id)}
                className={`inline-flex min-h-10 items-center rounded-full border px-4 text-aide font-bold transition ${
                  active
                    ? 'border-primaire bg-primaire text-sur-primaire shadow-carte'
                    : 'border-bordure bg-carte text-encre-douce hover:border-primaire hover:text-primaire'
                }`}
              >
                {site.name}
              </button>
            );
          })}
        </div>
      )}

      {incidentNotice && (
        <Message ton="succes" titre={tCommon('feedback.successTitle')}>
          {incidentNotice}
        </Message>
      )}

      {/* 4 KPIs principaux cliquables */}
      <section aria-label="KPIs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('biens')}
          className="group relative overflow-hidden rounded-carte border border-bordure bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 hover:border-primaire"
        >
          <span className="absolute inset-x-0 top-0 h-1 bg-primaire" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-aide font-medium text-encre-douce">{t('dashboard.kpiOccupancy')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-primaire">
                {metrics.occupancyRate} %
              </p>
            </div>
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <Building2 size={20} />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('loyers')}
          className="group relative overflow-hidden rounded-carte border border-bordure bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 hover:border-primaire"
        >
          <span className="absolute inset-x-0 top-0 h-1 bg-primaire/60" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-aide font-medium text-encre-douce">{t('dashboard.kpiExpected')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-encre">
                {formatMontant(metrics.totalDueFcfa)}
              </p>
            </div>
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <Receipt size={20} />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('loyers')}
          className="group relative overflow-hidden rounded-carte border border-bordure bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 hover:border-succes-texte"
        >
          <span className="absolute inset-x-0 top-0 h-1 bg-succes" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-aide font-medium text-encre-douce">{t('dashboard.kpiCollected')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-succes-texte">
                {formatMontant(metrics.totalCollectedFcfa)}
              </p>
            </div>
            <span className="rounded-xl bg-succes-doux p-2.5 text-succes-texte" aria-hidden="true">
              <Wallet size={20} />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('retards')}
          className="group relative overflow-hidden rounded-carte border border-bordure bg-carte p-4 text-left shadow-carte transition hover:-translate-y-0.5 hover:border-alerte"
        >
          <span className="absolute inset-x-0 top-0 h-1 bg-alerte" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-aide font-medium text-encre-douce">{t('dashboard.kpiArrears')}</p>
              <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-alerte">
                {formatMontant(metrics.totalArrearsFcfa)}
              </p>
            </div>
            <span className="rounded-xl bg-alerte-doux p-2.5 text-alerte" aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
          </div>
        </button>
      </section>

      {/* Signalements reçus — Interactif & Design SamaPlace */}
      <section aria-label={t('dashboard.incidentsTitle')} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => setIncidentStatusFilter((prev) => (prev === 'OPEN' ? 'ALL' : 'OPEN'))}
            className={`rounded-carte border bg-carte p-5 text-left shadow-carte transition hover:-translate-y-0.5 ${
              incidentStatusFilter === 'OPEN' ? 'border-primaire ring-2 ring-accent-doux' : 'border-bordure'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-doux text-primaire" aria-hidden="true">
                <ClipboardList size={22} />
              </span>
              <div>
                <p className="text-titre-1 font-extrabold tabular-nums text-primaire">
                  {metrics.incidentsOpen}
                </p>
                <p className="text-aide font-medium text-encre-douce">{t('dashboard.incidentsOpen')}</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIncidentStatusFilter((prev) => (prev === 'IN_PROGRESS' ? 'ALL' : 'IN_PROGRESS'))}
            className={`rounded-carte border bg-carte p-5 text-left shadow-carte transition hover:-translate-y-0.5 ${
              incidentStatusFilter === 'IN_PROGRESS' ? 'border-attente ring-2 ring-attente-doux' : 'border-bordure'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-attente-doux text-attente" aria-hidden="true">
                <Clock3 size={22} />
              </span>
              <div>
                <p className="text-titre-1 font-extrabold tabular-nums text-encre">
                  {metrics.incidentsInProgress}
                </p>
                <p className="text-aide font-medium text-encre-douce">{t('dashboard.incidentsInProgress')}</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIncidentStatusFilter((prev) => (prev === 'RESOLVED' ? 'ALL' : 'RESOLVED'))}
            className={`rounded-carte border bg-carte p-5 text-left shadow-carte transition hover:-translate-y-0.5 ${
              incidentStatusFilter === 'RESOLVED' ? 'border-succes-texte ring-2 ring-succes-doux' : 'border-bordure'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-succes-doux text-succes-texte" aria-hidden="true">
                <CheckCircle2 size={22} />
              </span>
              <div>
                <p className="text-titre-1 font-extrabold tabular-nums text-succes-texte">
                  {metrics.incidentsResolved}
                </p>
                <p className="text-aide font-medium text-encre-douce">{t('dashboard.incidentsResolved')}</p>
              </div>
            </div>
          </button>

          <Card className="flex flex-col justify-between bg-primaire p-5 text-sur-primaire">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-aide font-semibold text-sur-primaire/85">
                  {t('dashboard.incidentsResolutionRate', { rate: metrics.incidentsResolutionRate })}
                </p>
                <p className="mt-1 text-titre-1 font-extrabold tabular-nums text-sur-primaire">
                  {metrics.incidentsResolutionRate} %
                </p>
              </div>
              <span className="rounded-xl bg-carte/15 p-2.5 text-sur-primaire" aria-hidden="true">
                <TrendingUp size={20} />
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-carte/20">
              <div
                className="h-full rounded-full bg-succes transition-[width] duration-500"
                style={{ width: `${Math.min(100, metrics.incidentsResolutionRate)}%` }}
              />
            </div>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card as="section" className="min-w-0 space-y-4 overflow-hidden border border-bordure p-4 sm:p-5">
            <h2 className="text-titre-3 font-bold text-primaire">{t('dashboard.incidentsByCategory')}</h2>

            <div className="grid min-w-0 items-center gap-4 sm:grid-cols-[12rem_1fr]">
              <div className="relative mx-auto h-44 w-full max-w-[12rem]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={
                        metrics.incidentsTotal > 0
                          ? metrics.incidentCategoryData
                          : [{ category: 'NONE', label: t('dashboard.incidentsEmpty'), count: 1, percent: 100, color: SAMAPLACE_COLORS.grid }]
                      }
                      dataKey="count"
                      nameKey="label"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={metrics.incidentsTotal > 0 ? 3 : 0}
                      strokeWidth={0}
                    >
                      {(metrics.incidentsTotal > 0
                        ? metrics.incidentCategoryData
                        : [{ category: 'NONE', color: SAMAPLACE_COLORS.grid }]
                      ).map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    {metrics.incidentsTotal > 0 && (
                      <Tooltip
                        formatter={(value) => [`${value ?? 0}`, t('dashboard.incidentsTitle')]}
                      />
                    )}
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-titre-2 font-extrabold tabular-nums text-primaire">
                    {metrics.incidentsTotal}
                  </span>
                  <span className="text-xs font-semibold text-encre-douce">
                    {t('dashboard.incidentsTitle')}
                  </span>
                </div>
              </div>

              <ul className="space-y-1.5">
                {metrics.incidentCategoryData.map((item) => {
                  const active = incidentCategoryFilter === item.category;
                  return (
                    <li key={item.category}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setIncidentCategoryFilter((prev) =>
                            prev === item.category ? 'ALL' : item.category
                          )
                        }
                        className={`flex w-full items-center justify-between gap-2 rounded-petit px-2.5 py-1.5 text-aide transition ${
                          active ? 'bg-accent-doux font-bold' : 'hover:bg-glace-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 font-medium text-encre">
                          <span
                            className="inline-block size-3 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <span className="font-bold tabular-nums text-primaire">
                          {item.percent}% <span className="font-normal text-encre-douce">({item.count})</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>

          <Card as="section" className="min-w-0 space-y-4 overflow-hidden border border-bordure p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-titre-3 font-bold text-primaire">{t('dashboard.incidentsRecent')}</h2>
              <div className="flex flex-wrap gap-1">
                {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((status) => {
                  const active = incidentStatusFilter === status;
                  const label =
                    status === 'ALL'
                      ? t('dashboard.filterAllIncidents')
                      : status === 'OPEN'
                        ? t('dashboard.incidentsOpen')
                        : status === 'IN_PROGRESS'
                          ? t('dashboard.incidentsInProgress')
                          : t('dashboard.incidentsResolved');
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIncidentStatusFilter(status)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-primaire text-sur-primaire'
                          : 'bg-glace-50 text-encre-douce hover:bg-accent-doux hover:text-primaire'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {metrics.filteredIncidents.length === 0 ? (
              <p className="rounded-carte bg-glace-50 p-5 text-aide text-encre-douce">
                {t('dashboard.incidentsEmpty')}
              </p>
            ) : (
              <ul className="divide-y divide-bordure">
                {metrics.filteredIncidents.map((inc) => {
                  const CatIcon = INCIDENT_CATEGORY_ICONS[inc.category];
                  return (
                    <li key={inc.id} className="py-2 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => {
                          setIncidentNotice(null);
                          setSelectedIncident(inc);
                        }}
                        className="flex w-full min-w-0 flex-col gap-2 rounded-petit p-2 text-left transition hover:bg-glace-50 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span
                            className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-doux text-primaire"
                            aria-hidden="true"
                          >
                            <CatIcon size={18} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-corps-fort font-bold text-encre">
                              {inc.description}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-encre-douce">
                              <MapPin size={13} className="shrink-0" aria-hidden="true" />
                              <span>{inc.spaceCode}</span>
                              <span>·</span>
                              <span>
                                {formatLocalizedDate(
                                  inc.createdAt,
                                  { dateStyle: 'medium', timeStyle: 'short' },
                                  activeLocale
                                )}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-end gap-2 pl-13 sm:pl-0">
                          <Badge
                            statut={
                              inc.status === 'RESOLVED'
                                ? 'paye'
                                : inc.status === 'IN_PROGRESS'
                                  ? 'attente'
                                  : 'retard'
                            }
                          >
                            {inc.status === 'RESOLVED'
                              ? t('dashboard.incidentsResolved')
                              : inc.status === 'IN_PROGRESS'
                                ? t('dashboard.incidentsInProgress')
                                : t('dashboard.incidentsOpen')}
                          </Badge>
                          <ChevronRight size={16} className="text-encre-douce" aria-hidden="true" />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </section>

      {/* Courbe d'évolution financière (AreaChart) + Jauge d'occupation semi-circulaire */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.9fr)]">
        <Card as="section" className="flex min-w-0 flex-col justify-between space-y-3 overflow-hidden border border-bordure p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-titre-3 font-bold text-primaire">{t('dashboard.chartSiteTitle')}</h2>
              <p className="mt-0.5 text-aide text-encre-douce">{t('dashboard.chartSiteSubtitle')}</p>
            </div>
            <div className="inline-flex rounded-full border border-bordure bg-glace-50 p-0.5">
              {(['period', 'site'] as const).map((mode) => {
                const active = chartMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChartMode(mode)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-primaire text-sur-primaire shadow-sm'
                        : 'text-encre-douce hover:text-primaire'
                    }`}
                  >
                    {mode === 'period' ? t('dashboard.chartModePeriod') : t('dashboard.chartModeSite')}
                  </button>
                );
              })}
            </div>
          </div>

          {(chartMode === 'period' ? metrics.periodChartData : metrics.siteChartData).length === 0 ? (
            <p className="rounded-petit bg-glace-50 p-4 text-aide text-encre-douce">
              {t('dashboard.chartSiteEmpty')}
            </p>
          ) : (
            <div className="min-h-60 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartMode === 'period' ? metrics.periodChartData : metrics.siteChartData}
                  margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="spGradExpected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SAMAPLACE_COLORS.primary} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={SAMAPLACE_COLORS.primary} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="spGradCollected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SAMAPLACE_COLORS.mint} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={SAMAPLACE_COLORS.mint} stopOpacity={0.03} />
                    </linearGradient>
                    <linearGradient id="spGradArrears" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SAMAPLACE_COLORS.coral} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={SAMAPLACE_COLORS.coral} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={SAMAPLACE_COLORS.grid} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: SAMAPLACE_COLORS.slate, fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: SAMAPLACE_COLORS.grid }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatCompactAxisFcfa}
                    tick={{ fill: SAMAPLACE_COLORS.slate, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={46}
                  />
                  <Tooltip content={<SiteTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} iconType="circle" />
                  <Area
                    type="monotone"
                    dataKey="expected"
                    name={t('dashboard.chartExpected')}
                    stroke={SAMAPLACE_COLORS.primary}
                    strokeWidth={2.5}
                    fill="url(#spGradExpected)"
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="collected"
                    name={t('dashboard.chartCollected')}
                    stroke={SAMAPLACE_COLORS.mintDark}
                    strokeWidth={2.5}
                    fill="url(#spGradCollected)"
                    activeDot={{ r: 5 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="arrears"
                    name={t('dashboard.chartArrears')}
                    stroke={SAMAPLACE_COLORS.coral}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    fill="url(#spGradArrears)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card as="section" className="flex min-w-0 flex-col justify-between space-y-3 overflow-hidden border border-bordure p-4 sm:p-5">
          <div>
            <h2 className="text-titre-3 font-bold text-primaire">{t('dashboard.chartOccupancyTitle')}</h2>
            <p className="mt-0.5 text-aide text-encre-douce">{t('dashboard.chartOccupancySubtitle')}</p>
          </div>

          <div className="relative h-36 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={
                    metrics.totalSpaces > 0
                      ? metrics.occupancyChartData
                      : [{ key: 'occupied', label: t('dashboard.chartOccupancyTotal'), value: 1, color: SAMAPLACE_COLORS.grid }]
                  }
                  dataKey="value"
                  nameKey="label"
                  startAngle={180}
                  endAngle={0}
                  cx="50%"
                  cy="82%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={metrics.totalSpaces > 0 ? 3 : 0}
                  strokeWidth={0}
                >
                  {(metrics.totalSpaces > 0
                    ? metrics.occupancyChartData
                    : [{ key: 'empty', color: SAMAPLACE_COLORS.grid }]
                  ).map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                {metrics.totalSpaces > 0 && (
                  <Tooltip content={<OccupancyTooltip unitLabel={t('dashboard.chartOccupancyTotal')} />} />
                )}
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center">
              <span className="text-titre-1 font-extrabold tabular-nums text-primaire">
                {metrics.occupancyRate} %
              </span>
              <span className="text-xs font-semibold text-encre-douce">
                {t('dashboard.chartOccupancyRateLabel')} · {metrics.occupiedSpaces}/{metrics.totalSpaces}
              </span>
            </div>
          </div>

          <ul className="space-y-2.5 border-t border-bordure pt-3">
            {metrics.occupancyChartData.map((item) => {
              const pct =
                metrics.totalSpaces > 0 ? Math.round((item.value / metrics.totalSpaces) * 100) : 0;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => onNavigate('biens')}
                    className="w-full space-y-1 rounded-petit px-2 py-1 text-left transition hover:bg-glace-50"
                  >
                    <div className="flex items-center justify-between gap-2 text-aide">
                      <span className="flex items-center gap-2 font-semibold text-encre">
                        <span
                          className="inline-block size-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {item.label}
                      </span>
                      <span className="font-bold tabular-nums text-primaire">
                        {item.value} ({pct} %)
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-glace-50">
                      <div
                        className="h-full rounded-full transition-[width] duration-300"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Modale de détail & traitement d'un signalement */}
      <Modal
        open={selectedIncident !== null}
        titre={t('dashboard.incidentDetailTitle')}
        closeLabel={tCommon('actions.close')}
        onClose={() => setSelectedIncident(null)}
      >
        {selectedIncident && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-aide font-bold text-primaire">
                {t(`dashboard.incidentCategories.${selectedIncident.category}`)}
              </span>
              <Badge
                statut={
                  selectedIncident.status === 'RESOLVED'
                    ? 'paye'
                    : selectedIncident.status === 'IN_PROGRESS'
                      ? 'attente'
                      : 'retard'
                }
              >
                {selectedIncident.status === 'RESOLVED'
                  ? t('dashboard.incidentsResolved')
                  : selectedIncident.status === 'IN_PROGRESS'
                    ? t('dashboard.incidentsInProgress')
                    : t('dashboard.incidentsOpen')}
              </Badge>
            </div>

            <p className="rounded-carte bg-glace-50 p-4 text-corps text-encre">
              {selectedIncident.description}
            </p>

            <dl className="grid gap-2 text-aide sm:grid-cols-2">
              <div>
                <dt className="text-encre-douce">{t('dashboard.incidentSpaceLabel')}</dt>
                <dd className="font-bold text-encre">{selectedIncident.spaceCode}</dd>
              </div>
              <div>
                <dt className="text-encre-douce">{t('dashboard.incidentDateLabel')}</dt>
                <dd className="font-bold text-encre">
                  {formatLocalizedDate(
                    selectedIncident.createdAt,
                    { dateStyle: 'medium', timeStyle: 'short' },
                    activeLocale
                  )}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 border-t border-bordure pt-3">
              {selectedIncident.status !== 'IN_PROGRESS' && (
                <Button
                  taille="compact"
                  variante="secondaire"
                  chargement={updatingIncident}
                  onClick={() => void handleUpdateIncidentStatus('IN_PROGRESS')}
                >
                  {t('dashboard.incidentMarkInProgress')}
                </Button>
              )}
              {selectedIncident.status !== 'RESOLVED' ? (
                <Button
                  taille="compact"
                  chargement={updatingIncident}
                  onClick={() => void handleUpdateIncidentStatus('RESOLVED')}
                >
                  {t('dashboard.incidentMarkResolved')}
                </Button>
              ) : (
                <Button
                  taille="compact"
                  variante="secondaire"
                  chargement={updatingIncident}
                  onClick={() => void handleUpdateIncidentStatus('OPEN')}
                >
                  {t('dashboard.incidentReopen')}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
