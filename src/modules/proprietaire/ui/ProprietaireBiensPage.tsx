import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Archive, Building2, ChevronDown, ChevronRight, MapPin, Pencil, Phone, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
  Lease,
  Occupant,
  Site,
  Space,
  SpacePriceHistoryEntry,
  SupportedLocale,
  Zone,
} from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort, SetupPort } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  assignOccupantToSpace,
  loadSiteMetaMap,
  saveSiteMeta,
  type SiteAssignmentMeta,
} from '../domain/lease-assignment';
import {
  AmountField,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  DataTableCount,
  EmptyState,
  Field,
  Message,
  Modal,
  SearchField,
  SelectField,
  Skeleton,
  Tabs,
  formatMontant,
  type DataTableColumn,
} from '@shared/design-system';

type PropertyData = {
  sites: Site[];
  zones: Zone[];
  spaces: Space[];
  priceHistory: SpacePriceHistoryEntry[];
  occupants: Occupant[];
  leases: Lease[];
};
type StatusFilter = 'ALL' | Space['occupancyStatus'];
type EditorKind = 'site' | 'zone' | 'space';
type EditorForm = {
  kind: EditorKind;
  id?: string;
  name: string;
  city: string;
  siteAddress: string;
  siteManagerName: string;
  siteManagerPhone: string;
  siteId: string;
  zoneId: string;
  code: string;
  category: string;
  monthlyRentFcfa: number | null;
  occupancyStatus: Space['occupancyStatus'];
};
type AssignForm = {
  space: Space;
  fullName: string;
  phone: string;
  nationalId: string;
  activity: string;
  preferredLocale: SupportedLocale;
  startDate: string;
  monthlyRentFcfa: number | null;
};
type ArchiveTarget = { kind: EditorKind; id: string; label: string };
type FlattenedSpaceRow = {
  space: Space;
  site: Site | undefined;
  zone: Zone | undefined;
  historyCount: number;
};
type PriceHistoryRow = {
  id: string;
  effectiveAt: string;
  monthlyRentFcfa: number;
  deltaFcfa: number | null;
  isCurrent: boolean;
};

const SPACE_BADGE_STATUS: Record<Space['occupancyStatus'], 'paye' | 'nouveau' | 'attente'> = {
  AVAILABLE: 'paye',
  OCCUPIED: 'nouveau',
  MAINTENANCE: 'attente',
};

export interface ProprietaireBiensPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort?: OccupantLeasePort;
}

export function ProprietaireBiensPage({ ctx, setupPort, leasesPort }: ProprietaireBiensPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const tenantKey = ctx.tenantId ?? 'default';
  const [data, setData] = useState<PropertyData | null>(null);
  const [siteMetaMap, setSiteMetaMap] = useState<Record<string, SiteAssignmentMeta>>(() =>
    loadSiteMetaMap(tenantKey)
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [activeView, setActiveView] = useState<'tree' | 'table'>('tree');
  const [editor, setEditor] = useState<EditorForm | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [assignForm, setAssignForm] = useState<AssignForm | null>(null);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const [historySpace, setHistorySpace] = useState<Space | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null);
  const [expandedSiteIds, setExpandedSiteIds] = useState<Record<string, boolean>>({});
  const [expandedSpaceIds, setExpandedSpaceIds] = useState<Record<string, boolean>>({});

  function toggleSite(siteId: string) {
    setExpandedSiteIds((prev) => ({ ...prev, [siteId]: !prev[siteId] }));
  }

  function toggleSpace(spaceId: string) {
    setExpandedSpaceIds((prev) => ({ ...prev, [spaceId]: !prev[spaceId] }));
  }

  async function refresh() {
    const [sites, zones, spaces, priceHistory, occupants, leases] = await Promise.all([
      setupPort.listSites(ctx),
      setupPort.listZones(ctx),
      setupPort.listSpaces(ctx),
      setupPort.listSpacePriceHistory(ctx),
      leasesPort ? leasesPort.listOccupants(ctx) : Promise.resolve([]),
      leasesPort ? leasesPort.listLeases(ctx) : Promise.resolve([]),
    ]);
    setData({ sites, zones, spaces, priceHistory, occupants, leases });
    setSiteMetaMap(loadSiteMetaMap(tenantKey));
  }

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    void refresh()
      .catch(() => {
        if (active) setError(t('properties.loadError'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const statusLabels = useMemo<Record<Space['occupancyStatus'], string>>(
    () => ({
      AVAILABLE: t('properties.statusAvailable'),
      OCCUPIED: t('properties.statusOccupied'),
      MAINTENANCE: t('properties.statusMaintenance'),
    }),
    [t]
  );

  const tableLabels = useMemo(
    () => ({
      loading: tCommon('table.loading'),
      emptyTitle: t('properties.emptyFilteredTitle'),
      emptyText: t('properties.emptyFilteredSubtitle'),
      errorTitle: tCommon('table.errorTitle'),
      retry: tCommon('actions.retry'),
      paginationLabel: tCommon('table.paginationLabel'),
      previousLabel: tCommon('actions.previous'),
      nextLabel: tCommon('actions.next'),
      pageLabel: (current: number, total: number) => tCommon('table.pageOf', { current, total }),
    }),
    [t, tCommon]
  );

  const counts = useMemo(() => {
    const spaces = data?.spaces ?? [];
    return {
      sites: data?.sites.length ?? 0,
      zones: data?.zones.length ?? 0,
      spaces: spaces.length,
      available: spaces.filter((space) => space.occupancyStatus === 'AVAILABLE').length,
      occupied: spaces.filter((space) => space.occupancyStatus === 'OCCUPIED').length,
      maintenance: spaces.filter((space) => space.occupancyStatus === 'MAINTENANCE').length,
    };
  }, [data]);

  const tree = useMemo(() => {
    if (!data) return [];
    const search = query.trim().toLocaleLowerCase('fr');
    const hasFilter = Boolean(search) || statusFilter !== 'ALL';
    return data.sites
      .filter((site) => siteFilter === 'ALL' || site.id === siteFilter)
      .map((site) => ({
        site,
        zones: data.zones
          .filter((zone) => zone.siteId === site.id)
          .map((zone) => ({
            zone,
            spaces: data.spaces.filter((space) => {
              if (space.zoneId !== zone.id) return false;
              if (statusFilter !== 'ALL' && space.occupancyStatus !== statusFilter) return false;
              if (!search) return true;
              return `${site.name} ${site.city} ${zone.name} ${space.code} ${space.category}`
                .toLocaleLowerCase('fr')
                .includes(search);
            }),
          }))
          .filter(({ zone, spaces }) => {
            if (!hasFilter) return true;
            if (
              search &&
              statusFilter === 'ALL' &&
              `${site.name} ${site.city} ${zone.name}`.toLocaleLowerCase('fr').includes(search)
            ) {
              return true;
            }
            return spaces.length > 0;
          }),
      }))
      .filter(({ site, zones }) => {
        if (!hasFilter) return true;
        if (
          search &&
          statusFilter === 'ALL' &&
          `${site.name} ${site.city}`.toLocaleLowerCase('fr').includes(search)
        ) {
          return true;
        }
        return zones.length > 0;
      });
  }, [data, query, siteFilter, statusFilter]);

  const flattenedSpaces = useMemo<FlattenedSpaceRow[]>(() => {
    if (!data) return [];
    const siteMap = new Map(data.sites.map((site) => [site.id, site]));
    const zoneMap = new Map(data.zones.map((zone) => [zone.id, zone]));
    const historyCountMap = new Map<string, number>();
    for (const entry of data.priceHistory) {
      historyCountMap.set(entry.spaceId, (historyCountMap.get(entry.spaceId) ?? 0) + 1);
    }
    const search = query.trim().toLocaleLowerCase('fr');
    return data.spaces
      .map((space) => {
        const zone = zoneMap.get(space.zoneId);
        const site = zone ? siteMap.get(zone.siteId) : undefined;
        return {
          space,
          site,
          zone,
          historyCount: historyCountMap.get(space.id) ?? 0,
        };
      })
      .filter(({ space, site, zone }) => {
        if (siteFilter !== 'ALL' && site?.id !== siteFilter) return false;
        if (statusFilter !== 'ALL' && space.occupancyStatus !== statusFilter) return false;
        if (!search) return true;
        return `${site?.name ?? ''} ${site?.city ?? ''} ${zone?.name ?? ''} ${space.code} ${space.category}`
          .toLocaleLowerCase('fr')
          .includes(search);
      });
  }, [data, query, siteFilter, statusFilter]);

  const historyRows = useMemo<PriceHistoryRow[]>(() => {
    if (!data || !historySpace) return [];
    const entries = data.priceHistory
      .filter((entry) => entry.spaceId === historySpace.id)
      .sort((a, b) => b.effectiveAt.localeCompare(a.effectiveAt));
    return entries.map((entry, index) => {
      const previous = entries[index + 1];
      return {
        id: entry.id,
        effectiveAt: entry.effectiveAt,
        monthlyRentFcfa: entry.monthlyRentFcfa,
        deltaFcfa: previous ? entry.monthlyRentFcfa - previous.monthlyRentFcfa : null,
        isCurrent: index === 0,
      };
    });
  }, [data, historySpace]);

  const activeOccupantBySpace = useMemo(() => {
    const map = new Map<string, { occupant: Occupant; lease: Lease }>();
    if (!data) return map;
    const occupantById = new Map(data.occupants.map((occ) => [occ.id, occ]));
    for (const lease of data.leases) {
      if (lease.status !== 'ACTIVE') continue;
      const occupant = occupantById.get(lease.occupantId);
      if (occupant) map.set(lease.spaceId, { occupant, lease });
    }
    return map;
  }, [data]);

  const hasActiveFilters = Boolean(query.trim()) || siteFilter !== 'ALL' || statusFilter !== 'ALL';

  function resetFilters() {
    setQuery('');
    setSiteFilter('ALL');
    setStatusFilter('ALL');
  }

  function openEditor(kind: EditorKind, value?: Site | Zone | Space, parentId = '') {
    setError(null);
    setNotice(null);
    setEditorError(null);
    const base: EditorForm = {
      kind,
      name: '',
      city: '',
      siteAddress: '',
      siteManagerName: '',
      siteManagerPhone: '',
      siteId: data?.sites[0]?.id ?? '',
      zoneId: data?.zones[0]?.id ?? '',
      code: '',
      category: '',
      monthlyRentFcfa: null,
      occupancyStatus: 'AVAILABLE',
    };
    if (kind === 'site') {
      const site = value as Site | undefined;
      const meta = site ? siteMetaMap[site.id] : undefined;
      setEditor({
        ...base,
        id: site?.id,
        name: site?.name ?? '',
        city: site?.city ?? '',
        siteAddress: meta?.address ?? '',
        siteManagerName: meta?.managerName ?? '',
        siteManagerPhone: meta?.managerPhone ?? '',
      });
      return;
    }
    if (kind === 'zone') {
      const zone = value as Zone | undefined;
      setEditor({
        ...base,
        id: zone?.id,
        siteId: zone?.siteId ?? (parentId || base.siteId),
        name: zone?.name ?? '',
      });
      return;
    }
    const space = value as Space | undefined;
    setEditor({
      ...base,
      id: space?.id,
      zoneId: space?.zoneId ?? (parentId || base.zoneId),
      code: space?.code ?? '',
      category: space?.category ?? '',
      monthlyRentFcfa: space ? space.monthlyRentFcfa : null,
      occupancyStatus: space?.occupancyStatus ?? 'AVAILABLE',
    });
  }

  function openAssignModal(space: Space) {
    setError(null);
    setNotice(null);
    setAssignError(null);
    setAssignForm({
      space,
      fullName: '',
      phone: '',
      nationalId: '',
      activity: space.category,
      preferredLocale: activeLocale === 'wo' ? 'wo' : 'fr',
      startDate: new Date().toISOString().slice(0, 10),
      monthlyRentFcfa: space.monthlyRentFcfa,
    });
  }

  async function submitAssign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assignForm) return;
    setAssignError(null);
    setError(null);
    setNotice(null);

    if (
      !assignForm.fullName.trim() ||
      !assignForm.phone.trim() ||
      !assignForm.nationalId.trim() ||
      !assignForm.activity.trim() ||
      !assignForm.startDate.trim() ||
      assignForm.monthlyRentFcfa === null ||
      assignForm.monthlyRentFcfa <= 0
    ) {
      setAssignError(t('properties.assignValidationError'));
      return;
    }

    setIsAssigning(true);
    try {
      const result = await assignOccupantToSpace(ctx, setupPort, {
        space: assignForm.space,
        fullName: assignForm.fullName,
        phone: assignForm.phone,
        nationalId: assignForm.nationalId,
        activity: assignForm.activity,
        preferredLocale: assignForm.preferredLocale,
        startDate: assignForm.startDate,
        monthlyRentFcfa: assignForm.monthlyRentFcfa,
      });
      await refresh();
      setAssignForm(null);
      setNotice(t('properties.assignSuccess', { code: result.space.code, name: result.occupant.fullName }));
    } catch (reason) {
      setAssignError(
        reason instanceof Error && reason.message === 'ASSIGN_VALIDATION_ERROR'
          ? t('properties.assignValidationError')
          : reason instanceof Error
            ? reason.message
            : t('properties.saveError')
      );
    } finally {
      setIsAssigning(false);
    }
  }

  async function saveEditor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    setEditorError(null);
    setError(null);
    setNotice(null);

    if (editor.kind === 'zone' && !editor.siteId) {
      setEditorError(t('properties.siteRequired'));
      return;
    }
    if (editor.kind === 'space') {
      if (!editor.zoneId) {
        setEditorError(t('properties.spaceZoneRequired'));
        return;
      }
      if (editor.monthlyRentFcfa === null || editor.monthlyRentFcfa <= 0) {
        setEditorError(t('properties.spaceRentRequired'));
        return;
      }
    }

    setIsSaving(true);
    try {
      if (editor.kind === 'site') {
        const input = { name: editor.name, city: editor.city };
        const savedSite = editor.id
          ? await setupPort.updateSite(ctx, editor.id, input)
          : await setupPort.createSite(ctx, input);
        saveSiteMeta(tenantKey, savedSite.id, {
          address: editor.siteAddress,
          managerName: editor.siteManagerName,
          managerPhone: editor.siteManagerPhone,
        });
      } else if (editor.kind === 'zone') {
        const input = { siteId: editor.siteId, name: editor.name };
        if (editor.id) await setupPort.updateZone(ctx, editor.id, input);
        else await setupPort.createZone(ctx, input);
      } else {
        const input = {
          zoneId: editor.zoneId,
          code: editor.code,
          category: editor.category,
          monthlyRentFcfa: editor.monthlyRentFcfa ?? 0,
          occupancyStatus: editor.occupancyStatus,
        };
        if (editor.id) await setupPort.updateSpace(ctx, editor.id, input);
        else await setupPort.createSpace(ctx, input);
      }
      await refresh();
      setEditor(null);
      setNotice(t('properties.saveSuccess'));
    } catch (reason) {
      setEditorError(reason instanceof Error ? reason.message : t('properties.saveError'));
    } finally {
      setIsSaving(false);
    }
  }

  async function archiveCurrent() {
    if (!archiveTarget) return;
    setError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      if (archiveTarget.kind === 'site') await setupPort.archiveSite(ctx, archiveTarget.id);
      else if (archiveTarget.kind === 'zone') await setupPort.archiveZone(ctx, archiveTarget.id);
      else await setupPort.archiveSpace(ctx, archiveTarget.id);
      await refresh();
      setNotice(t('properties.archiveSuccess', { label: archiveTarget.label }));
      setArchiveTarget(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('properties.archiveError'));
      setArchiveTarget(null);
    } finally {
      setIsSaving(false);
    }
  }

  const spaceColumns = useMemo<DataTableColumn<FlattenedSpaceRow>[]>(
    () => [
      {
        key: 'code',
        header: t('properties.space'),
        mobileRole: 'title',
        sortValue: (row) => row.space.code,
        render: (row) => (
          <div>
            <p className="font-bold text-primaire">{row.space.code}</p>
            <p className="text-aide text-encre-douce">{row.space.category}</p>
          </div>
        ),
      },
      {
        key: 'location',
        header: t('properties.locationColumn'),
        sortValue: (row) => `${row.site?.name ?? ''} ${row.zone?.name ?? ''}`,
        render: (row) => (
          <span>
            {row.site?.name ?? '—'} › {row.zone?.name ?? '—'}
          </span>
        ),
      },
      {
        key: 'rent',
        header: t('properties.referenceRentShort'),
        align: 'right',
        mobileRole: 'amount',
        sortValue: (row) => row.space.monthlyRentFcfa,
        render: (row) => (
          <span className="font-extrabold text-primaire">{formatMontant(row.space.monthlyRentFcfa)}</span>
        ),
      },
      {
        key: 'status',
        header: t('properties.statusColumn'),
        sortValue: (row) => statusLabels[row.space.occupancyStatus],
        render: (row) => {
          const active = activeOccupantBySpace.get(row.space.id);
          return (
            <div className="space-y-1">
              <Badge statut={SPACE_BADGE_STATUS[row.space.occupancyStatus]}>
                {statusLabels[row.space.occupancyStatus]}
              </Badge>
              {active && (
                <p className="text-aide font-medium text-encre-douce">
                  {t('properties.assignedTo', { name: active.occupant.fullName })}
                </p>
              )}
            </div>
          );
        },
      },
      {
        key: 'actions',
        header: t('properties.actionsColumn'),
        mobileRole: 'action',
        render: (row) => (
          <div className="flex items-center gap-2">
            {row.space.occupancyStatus === 'AVAILABLE' && (
              <button
                type="button"
                aria-label={t('properties.assignTenant')}
                title={t('properties.assignTenant')}
                onClick={() => openAssignModal(row.space)}
                className="inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100"
              >
                <UserPlus size={18} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              aria-label={t('properties.edit')}
              title={t('properties.edit')}
              onClick={() => openEditor('space', row.space)}
              className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
            >
              <Pencil size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={t('properties.archive')}
              disabled={row.space.occupancyStatus === 'OCCUPIED'}
              title={row.space.occupancyStatus === 'OCCUPIED' ? t('properties.archiveSpaceHint') : t('properties.archive')}
              onClick={() =>
                setArchiveTarget({ kind: 'space', id: row.space.id, label: row.space.code })
              }
              className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </div>
        ),
      },
    ],
    [t, statusLabels]
  );

  const historyColumns = useMemo<DataTableColumn<PriceHistoryRow>[]>(
    () => [
      {
        key: 'effectiveAt',
        header: t('properties.priceHistoryEffective'),
        mobileRole: 'title',
        sortValue: (row) => row.effectiveAt,
        render: (row) => (
          <div className="flex flex-wrap items-center gap-2">
            <span>{formatLocalizedDate(row.effectiveAt, { dateStyle: 'medium' }, activeLocale)}</span>
            {row.isCurrent && <Badge statut="paye">{t('properties.priceHistoryCurrent')}</Badge>}
          </div>
        ),
      },
      {
        key: 'amount',
        header: t('properties.priceHistoryAmount'),
        align: 'right',
        mobileRole: 'amount',
        sortValue: (row) => row.monthlyRentFcfa,
        render: (row) => (
          <span className="font-extrabold text-primaire">{formatMontant(row.monthlyRentFcfa)}</span>
        ),
      },
      {
        key: 'delta',
        header: t('properties.priceHistoryChange'),
        align: 'right',
        render: (row) => {
          if (row.deltaFcfa === null) {
            return <span className="text-aide text-encre-douce">{t('properties.priceHistoryInitial')}</span>;
          }
          if (row.deltaFcfa === 0) {
            return <span className="text-aide text-encre-douce">0 F</span>;
          }
          const positive = row.deltaFcfa > 0;
          return (
            <span className={`font-bold tabular-nums ${positive ? 'text-succes-texte' : 'text-alerte'}`}>
              {positive ? `+${formatMontant(row.deltaFcfa)}` : `-${formatMontant(Math.abs(row.deltaFcfa))}`}
            </span>
          );
        },
      },
    ],
    [t, activeLocale]
  );

  const summaryCards: Array<{
    key: string;
    label: string;
    count: number;
    filterValue?: StatusFilter;
    toneClass: string;
  }> = [
    { key: 'sites', label: t('properties.sites'), count: counts.sites, toneClass: 'text-primaire' },
    { key: 'zones', label: t('properties.zones'), count: counts.zones, toneClass: 'text-primaire' },
    { key: 'spaces', label: t('properties.spaces'), count: counts.spaces, filterValue: 'ALL', toneClass: 'text-encre' },
    { key: 'available', label: t('properties.availablePlural'), count: counts.available, filterValue: 'AVAILABLE', toneClass: 'text-succes-texte' },
    { key: 'occupied', label: t('properties.occupiedPlural'), count: counts.occupied, filterValue: 'OCCUPIED', toneClass: 'text-primaire' },
    { key: 'maintenance', label: t('properties.maintenancePlural'), count: counts.maintenance, filterValue: 'MAINTENANCE', toneClass: 'text-attente' },
  ];

  const editorTitle = editor
    ? editor.kind === 'site'
      ? editor.id ? t('properties.editorEditSite') : t('properties.editorCreateSite')
      : editor.kind === 'zone'
        ? editor.id ? t('properties.editorEditZone') : t('properties.editorCreateZone')
        : editor.id ? t('properties.editorEditSpace') : t('properties.editorCreateSpace')
    : '';

  const treeContent = (
    <section aria-label={t('properties.treeAria')} className="space-y-4">
      {tree.map(({ site, zones }) => {
        const siteMeta = siteMetaMap[site.id];
        const isSiteOpen = Boolean(expandedSiteIds[site.id]);
        return (
        <Card as="article" key={site.id} className="overflow-hidden p-0">
          <header
            role="button"
            tabIndex={0}
            aria-expanded={isSiteOpen}
            onClick={() => toggleSite(site.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleSite(site.id);
              }
            }}
            className={`flex cursor-pointer flex-wrap items-center gap-3 bg-glace-50 py-4 pl-4 pr-8 transition hover:bg-glace-100/70 ${
              isSiteOpen ? 'border-b border-bordure' : ''
            }`}
          >
            <span className="text-primaire" aria-hidden="true">
              {isSiteOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </span>
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <Building2 size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-titre-3 font-bold text-primaire">{site.name}</h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-aide text-encre-douce">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={15} aria-hidden="true" />
                  <span>{siteMeta?.address ? `${site.city} · ${siteMeta.address}` : site.city}</span>
                </span>
                {siteMeta?.managerName && (
                  <span className="inline-flex items-center gap-1 font-medium text-primaire">
                    <UserCheck size={14} aria-hidden="true" />
                    <span>{t('properties.siteManagerBadge', { name: siteMeta.managerName })}</span>
                  </span>
                )}
                {siteMeta?.managerPhone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone size={14} aria-hidden="true" />
                    <span>{siteMeta.managerPhone}</span>
                  </span>
                )}
              </div>
            </div>
            <span className="rounded-full bg-carte px-3 py-1 text-aide font-semibold text-encre-douce">
              {t('properties.zoneCount', { count: zones.length })}
            </span>
            <div
              className="flex flex-wrap items-center gap-2"
              onClick={(event) => event.stopPropagation()}
            >
              <Button taille="compact" variante="secondaire" icone="plus" onClick={() => openEditor('zone', undefined, site.id)}>
                {t('properties.addZone')}
              </Button>
              <button
                type="button"
                aria-label={t('properties.edit')}
                title={t('properties.edit')}
                onClick={() => openEditor('site', site)}
                className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
              >
                <Pencil size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={t('properties.archive')}
                disabled={data?.zones.some((zone) => zone.siteId === site.id) ?? false}
                title={(data?.zones.some((zone) => zone.siteId === site.id) ?? false) ? t('properties.archiveSiteHint') : t('properties.archive')}
                onClick={() => setArchiveTarget({ kind: 'site', id: site.id, label: site.name })}
                className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
              >
                <Archive size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          {isSiteOpen && (
          <div className="space-y-4 p-4">
            {zones.length === 0 ? (
              <p className="rounded-petit bg-fond p-3 text-aide text-encre-douce">
                {t('properties.emptyZoneFiltered')}
              </p>
            ) : (
              zones.map(({ zone, spaces }) => (
                <section key={zone.id} aria-label={`${t('properties.zone')} ${zone.name}`}>
                  <div className="mb-3 flex flex-wrap items-center gap-2 pl-0 pr-4">
                    <h3 className="mr-auto text-corps-fort font-bold text-encre">{zone.name}</h3>
                    <span className="text-aide font-medium text-encre-douce">
                      {t('properties.spaceCount', { count: spaces.length })}
                    </span>
                    <Button taille="compact" variante="secondaire" icone="plus" onClick={() => openEditor('space', undefined, zone.id)}>
                      {t('properties.addSpace')}
                    </Button>
                    <button
                      type="button"
                      aria-label={t('properties.edit')}
                      title={t('properties.edit')}
                      onClick={() => openEditor('zone', zone)}
                      className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
                    >
                      <Pencil size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={t('properties.archive')}
                      disabled={data?.spaces.some((space) => space.zoneId === zone.id) ?? false}
                      title={(data?.spaces.some((space) => space.zoneId === zone.id) ?? false) ? t('properties.archiveZoneHint') : t('properties.archive')}
                      onClick={() => setArchiveTarget({ kind: 'zone', id: zone.id, label: zone.name })}
                      className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
                    >
                      <Archive size={18} aria-hidden="true" />
                    </button>
                  </div>

                  {spaces.length === 0 ? (
                    <p className="rounded-petit bg-fond p-3 text-aide text-encre-douce">
                      {t('properties.emptyZoneFiltered')}
                    </p>
                  ) : (
                    <ul className="divide-y divide-bordure rounded-carte border border-bordure bg-carte">
                      {spaces.map((space) => {
                        const active = activeOccupantBySpace.get(space.id);
                        const isSpaceOpen = Boolean(expandedSpaceIds[space.id]);
                        return (
                          <li key={space.id} className="overflow-hidden">
                            <div
                              role="button"
                              tabIndex={0}
                              aria-expanded={isSpaceOpen}
                              onClick={() => toggleSpace(space.id)}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                  event.preventDefault();
                                  toggleSpace(space.id);
                                }
                              }}
                              className="flex cursor-pointer flex-col gap-3 p-4 transition hover:bg-glace-50/60 lg:flex-row lg:items-center lg:justify-between"
                            >
                              <div className="flex min-w-0 flex-1 items-start gap-3">
                                <span className="mt-1 shrink-0 text-primaire" aria-hidden="true">
                                  {isSpaceOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                </span>
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2.5">
                                    <p className="text-corps-fort font-bold text-primaire">{space.code}</p>
                                    <span className="text-aide text-encre-douce">· {space.category}</span>
                                    <Badge statut={SPACE_BADGE_STATUS[space.occupancyStatus]}>
                                      {statusLabels[space.occupancyStatus]}
                                    </Badge>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                    <p className="text-corps text-encre">
                                      {t('properties.referenceRent')} :{' '}
                                      <strong className="font-extrabold tabular-nums text-primaire">
                                        {formatMontant(space.monthlyRentFcfa)}
                                      </strong>
                                    </p>
                                    {active && (
                                      <p className="inline-flex items-center gap-1.5 text-aide font-medium text-encre-douce">
                                        <UserCheck size={14} className="text-primaire" aria-hidden="true" />
                                        <span>{t('properties.assignedTo', { name: active.occupant.fullName })}</span>
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div
                                className="flex shrink-0 items-center gap-2"
                                onClick={(event) => event.stopPropagation()}
                              >
                                {space.occupancyStatus === 'AVAILABLE' && (
                                  <button
                                    type="button"
                                    aria-label={t('properties.assignTenant')}
                                    title={t('properties.assignTenant')}
                                    onClick={() => openAssignModal(space)}
                                    className="inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100"
                                  >
                                    <UserPlus size={18} aria-hidden="true" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  aria-label={t('properties.edit')}
                                  title={t('properties.edit')}
                                  onClick={() => openEditor('space', space)}
                                  className="inline-flex size-11 items-center justify-center rounded-bouton bg-accent-doux text-primaire transition hover:bg-ciel-200"
                                >
                                  <Pencil size={18} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={t('properties.archive')}
                                  disabled={space.occupancyStatus === 'OCCUPIED'}
                                  title={space.occupancyStatus === 'OCCUPIED' ? t('properties.archiveSpaceHint') : t('properties.archive')}
                                  onClick={() =>
                                    setArchiveTarget({ kind: 'space', id: space.id, label: space.code })
                                  }
                                  className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
                                >
                                  <Trash2 size={18} aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            {isSpaceOpen && (
                              <div className="border-t border-bordure bg-glace-50/70 px-4 py-3.5 pl-11">
                                <p className="mb-2.5 text-aide font-bold uppercase tracking-wide text-primaire">
                                  {t('properties.spaceDetailsTitle')}
                                </p>
                                <dl className="grid gap-3 text-aide sm:grid-cols-2 lg:grid-cols-4">
                                  <div>
                                    <dt className="text-encre-douce">{t('properties.spaceCodeLabel')}</dt>
                                    <dd className="font-semibold text-encre">{space.code}</dd>
                                  </div>
                                  <div>
                                    <dt className="text-encre-douce">{t('properties.spaceCategoryLabel')}</dt>
                                    <dd className="font-semibold text-encre">{space.category}</dd>
                                  </div>
                                  <div>
                                    <dt className="text-encre-douce">{t('properties.statusColumn')}</dt>
                                    <dd className="font-semibold text-encre">{statusLabels[space.occupancyStatus]}</dd>
                                  </div>
                                  <div>
                                    <dt className="text-encre-douce">{t('properties.referenceRent')}</dt>
                                    <dd className="font-bold tabular-nums text-primaire">
                                      {formatMontant(space.monthlyRentFcfa)}
                                    </dd>
                                  </div>
                                </dl>

                                {active ? (
                                  <dl className="mt-3 grid gap-3 border-t border-bordure pt-3 text-aide sm:grid-cols-2 lg:grid-cols-3">
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.tenantFullName')}</dt>
                                      <dd className="font-bold text-primaire">{active.occupant.fullName}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.tenantPhone')}</dt>
                                      <dd className="font-semibold text-encre">{active.occupant.phone}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.tenantNationalId')}</dt>
                                      <dd className="font-semibold text-encre">{active.occupant.nationalId}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.tenantActivity')}</dt>
                                      <dd className="font-semibold text-encre">{active.occupant.activity}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.leaseStartDate')}</dt>
                                      <dd className="font-semibold text-encre">
                                        {formatLocalizedDate(active.lease.startDate)}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-encre-douce">{t('properties.leaseMonthlyRent')}</dt>
                                      <dd className="font-bold tabular-nums text-primaire">
                                        {formatMontant(active.lease.monthlyRentFcfa)}
                                      </dd>
                                    </div>
                                  </dl>
                                ) : (
                                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-bordure pt-3">
                                    <p className="text-aide text-encre-douce">{t('properties.noTenantAssigned')}</p>
                                    {space.occupancyStatus === 'AVAILABLE' && (
                                      <Button
                                        taille="compact"
                                        variante="secondaire"
                                        icone="plus"
                                        onClick={() => openAssignModal(space)}
                                      >
                                        {t('properties.assignTenant')}
                                      </Button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              ))
            )}
          </div>
          )}
        </Card>
        );
      })}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-titre-2 font-extrabold text-primaire">{t('properties.pageTitle')}</h2>
          <p className="max-w-2xl text-corps text-encre-douce">{t('properties.pageSubtitle')}</p>
        </div>
        <Button taille="compact" icone="plus" onClick={() => openEditor('site')}>
          {t('properties.createSite')}
        </Button>
      </div>

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <section aria-label={t('properties.summaryAria')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map(({ key, label, count, filterValue, toneClass }) => {
          const isSelected = filterValue !== undefined && statusFilter === filterValue;
          if (filterValue !== undefined) {
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setStatusFilter((prev) => (prev === filterValue && filterValue !== 'ALL' ? 'ALL' : filterValue))
                }
                className={`min-h-20 rounded-carte border-2 bg-carte p-3 text-left shadow-carte transition sm:p-4 ${
                  isSelected ? 'border-primaire bg-accent-doux/40' : 'border-transparent hover:border-bordure-champ'
                }`}
              >
                <p className="text-aide font-medium text-encre-douce">{label}</p>
                <p className={`mt-1 text-titre-1 font-extrabold tabular-nums ${toneClass}`}>{count}</p>
              </button>
            );
          }
          return (
            <Card key={key} className="p-3 sm:p-4">
              <p className="text-aide font-medium text-encre-douce">{label}</p>
              <p className={`mt-1 text-titre-1 font-extrabold tabular-nums ${toneClass}`}>{count}</p>
            </Card>
          );
        })}
      </section>

      <Card as="section" className="grid gap-4 p-4 md:grid-cols-[minmax(14rem,1fr)_minmax(11rem,0.55fr)_minmax(11rem,0.55fr)_auto] md:items-end">
        <SearchField
          libelle={t('properties.searchLabel')}
          placeholder={t('properties.searchPlaceholder')}
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          clearLabel={tCommon('actions.clearSearch')}
        />
        <SelectField
          libelle={t('properties.site')}
          value={siteFilter}
          onChange={(event) => setSiteFilter(event.target.value)}
          options={[
            { valeur: 'ALL', libelle: t('properties.allSites') },
            ...(data?.sites.map((site) => ({ valeur: site.id, libelle: site.name })) ?? []),
          ]}
        />
        <SelectField
          libelle={t('properties.filterStatusLabel')}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          options={[
            { valeur: 'ALL', libelle: t('properties.allStatuses') },
            { valeur: 'AVAILABLE', libelle: t('properties.availablePlural') },
            { valeur: 'OCCUPIED', libelle: t('properties.occupiedPlural') },
            { valeur: 'MAINTENANCE', libelle: t('properties.maintenancePlural') },
          ]}
        />
        {hasActiveFilters && (
          <Button taille="compact" variante="discret" onClick={resetFilters}>
            {t('properties.resetFilters')}
          </Button>
        )}
      </Card>

      {isLoading && (
        <Card className="grid gap-3 p-5">
          <p className="text-aide font-semibold text-encre-douce">{t('properties.loading')}</p>
          <Skeleton forme="titre" className="w-1/3" />
          <Skeleton forme="ligne" className="w-full" />
          <Skeleton forme="ligne" className="w-4/5" />
        </Card>
      )}

      {!isLoading && !error && counts.sites === 0 && (
        <Card className="p-6">
          <EmptyState
            icone="biens"
            titre={t('properties.emptyTitle')}
            texte={t('properties.emptySubtitle')}
            action={
              <Button taille="compact" icone="plus" onClick={() => openEditor('site')}>
                {t('properties.createFirstSite')}
              </Button>
            }
          />
        </Card>
      )}

      {!isLoading && !error && counts.sites > 0 && (
        <div className="space-y-4">
          <DataTableCount count={flattenedSpaces.length} label={t('properties.resultsLabel')} />
          <Tabs
            label={t('properties.viewTabsLabel')}
            actif={activeView}
            onChange={(id) => setActiveView(id as 'tree' | 'table')}
            items={[
              {
                id: 'tree',
                libelle: t('properties.viewTree'),
                icone: 'biens',
                contenu:
                  tree.length === 0 ? (
                    <Card className="p-6">
                      <EmptyState
                        titre={t('properties.emptyFilteredTitle')}
                        texte={t('properties.emptyFilteredSubtitle')}
                        action={
                          hasActiveFilters ? (
                            <Button taille="compact" variante="secondaire" onClick={resetFilters}>
                              {t('properties.resetFilters')}
                            </Button>
                          ) : undefined
                        }
                      />
                    </Card>
                  ) : (
                    treeContent
                  ),
              },
              {
                id: 'table',
                libelle: t('properties.viewTable'),
                icone: 'accueil',
                contenu: (
                  <DataTable
                    rows={flattenedSpaces}
                    columns={spaceColumns}
                    getRowKey={(row) => row.space.id}
                    caption={t('properties.tableCaption')}
                    pageSize={8}
                    labels={tableLabels}
                    emptyAction={
                      hasActiveFilters ? (
                        <Button taille="compact" variante="secondaire" onClick={resetFilters}>
                          {t('properties.resetFilters')}
                        </Button>
                      ) : undefined
                    }
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal
        open={editor !== null}
        titre={editorTitle}
        closeLabel={t('properties.close')}
        onClose={() => {
          if (!isSaving) {
            setEditor(null);
            setEditorError(null);
          }
        }}
      >
        {editor && (
          <form onSubmit={(event) => void saveEditor(event)} className="grid gap-4">
            <p className="text-aide text-encre-douce">{t('properties.editorHint')}</p>
            {editorError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {editorError}
              </Message>
            )}

            {editor.kind === 'site' && (
              <>
                <Field
                  libelle={t('properties.siteNameLabel')}
                  placeholder={t('properties.siteNamePlaceholder')}
                  required
                  maxLength={100}
                  value={editor.name}
                  onChange={(event) => setEditor({ ...editor, name: event.target.value })}
                />
                <Field
                  libelle={t('properties.cityLabel')}
                  placeholder={t('properties.cityPlaceholder')}
                  required
                  maxLength={80}
                  value={editor.city}
                  onChange={(event) => setEditor({ ...editor, city: event.target.value })}
                />
                <Field
                  libelle={t('properties.siteAddressLabel')}
                  placeholder={t('properties.siteAddressPlaceholder')}
                  maxLength={140}
                  value={editor.siteAddress}
                  onChange={(event) => setEditor({ ...editor, siteAddress: event.target.value })}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    libelle={t('properties.siteManagerLabel')}
                    placeholder={t('properties.siteManagerPlaceholder')}
                    maxLength={80}
                    value={editor.siteManagerName}
                    onChange={(event) => setEditor({ ...editor, siteManagerName: event.target.value })}
                  />
                  <Field
                    libelle={t('properties.siteManagerPhoneLabel')}
                    placeholder={t('properties.siteManagerPhonePlaceholder')}
                    maxLength={30}
                    value={editor.siteManagerPhone}
                    onChange={(event) => setEditor({ ...editor, siteManagerPhone: event.target.value })}
                  />
                </div>
              </>
            )}

            {editor.kind === 'zone' && (
              <>
                <SelectField
                  libelle={t('properties.site')}
                  value={editor.siteId}
                  onChange={(event) => setEditor({ ...editor, siteId: event.target.value })}
                  options={data?.sites.map((site) => ({ valeur: site.id, libelle: site.name })) ?? []}
                />
                <Field
                  libelle={t('properties.zoneNameLabel')}
                  placeholder={t('properties.zoneNamePlaceholder')}
                  required
                  maxLength={100}
                  value={editor.name}
                  onChange={(event) => setEditor({ ...editor, name: event.target.value })}
                />
              </>
            )}

            {editor.kind === 'space' && (
              <>
                <SelectField
                  libelle={t('properties.zone')}
                  value={editor.zoneId}
                  onChange={(event) => setEditor({ ...editor, zoneId: event.target.value })}
                  options={
                    data?.zones.map((zone) => ({
                      valeur: zone.id,
                      libelle: `${data.sites.find((site) => site.id === zone.siteId)?.name ?? t('properties.site')} · ${zone.name}`,
                    })) ?? []
                  }
                />
                <Field
                  libelle={t('properties.spaceCodeLabel')}
                  placeholder={t('properties.spaceCodePlaceholder')}
                  required
                  maxLength={40}
                  value={editor.code}
                  onChange={(event) => setEditor({ ...editor, code: event.target.value })}
                />
                <Field
                  libelle={t('properties.spaceCategoryLabel')}
                  placeholder={t('properties.spaceCategoryPlaceholder')}
                  required
                  maxLength={80}
                  value={editor.category}
                  onChange={(event) => setEditor({ ...editor, category: event.target.value })}
                />
                <AmountField
                  libelle={t('properties.spaceRentLabel')}
                  aide={t('properties.spaceRentHelp')}
                  valeur={editor.monthlyRentFcfa}
                  onChange={(value) => setEditor({ ...editor, monthlyRentFcfa: value })}
                />
                <SelectField
                  libelle={t('properties.statusColumn')}
                  value={editor.occupancyStatus}
                  onChange={(event) =>
                    setEditor({ ...editor, occupancyStatus: event.target.value as Space['occupancyStatus'] })
                  }
                  options={[
                    { valeur: 'AVAILABLE', libelle: t('properties.statusAvailable') },
                    { valeur: 'OCCUPIED', libelle: t('properties.statusOccupied') },
                    { valeur: 'MAINTENANCE', libelle: t('properties.statusMaintenance') },
                  ]}
                />
              </>
            )}

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <Button
                type="button"
                variante="secondaire"
                onClick={() => {
                  setEditor(null);
                  setEditorError(null);
                }}
              >
                {t('properties.cancel')}
              </Button>
              <Button
                type="submit"
                chargement={isSaving}
                texteChargement={t('properties.saving')}
              >
                {t('properties.save')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={assignForm !== null}
        titre={assignForm ? t('properties.assignTenantTitle', { code: assignForm.space.code }) : ''}
        closeLabel={t('properties.close')}
        onClose={() => {
          if (!isAssigning) {
            setAssignForm(null);
            setAssignError(null);
          }
        }}
      >
        {assignForm && (
          <form onSubmit={(event) => void submitAssign(event)} className="grid gap-4">
            <p className="text-aide text-encre-douce">{t('properties.assignTenantHint')}</p>
            {assignError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {assignError}
              </Message>
            )}

            <Field
              libelle={t('properties.tenantFullName')}
              placeholder={t('properties.tenantFullNamePlaceholder')}
              required
              maxLength={100}
              value={assignForm.fullName}
              onChange={(event) => setAssignForm({ ...assignForm, fullName: event.target.value })}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                libelle={t('properties.tenantPhone')}
                placeholder={t('properties.tenantPhonePlaceholder')}
                required
                maxLength={30}
                value={assignForm.phone}
                onChange={(event) => setAssignForm({ ...assignForm, phone: event.target.value })}
              />
              <Field
                libelle={t('properties.tenantNationalId')}
                placeholder={t('properties.tenantNationalIdPlaceholder')}
                required
                maxLength={50}
                value={assignForm.nationalId}
                onChange={(event) => setAssignForm({ ...assignForm, nationalId: event.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                libelle={t('properties.tenantActivity')}
                placeholder={t('properties.tenantActivityPlaceholder')}
                required
                maxLength={80}
                value={assignForm.activity}
                onChange={(event) => setAssignForm({ ...assignForm, activity: event.target.value })}
              />
              <SelectField
                libelle={t('properties.tenantLocale')}
                value={assignForm.preferredLocale}
                onChange={(event) =>
                  setAssignForm({ ...assignForm, preferredLocale: event.target.value as SupportedLocale })
                }
                options={[
                  { valeur: 'fr', libelle: 'Français' },
                  { valeur: 'wo', libelle: 'Wolof' },
                ]}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                type="date"
                libelle={t('properties.leaseStartDate')}
                required
                value={assignForm.startDate}
                onChange={(event) => setAssignForm({ ...assignForm, startDate: event.target.value })}
              />
              <AmountField
                libelle={t('properties.leaseRentLabel')}
                valeur={assignForm.monthlyRentFcfa}
                onChange={(value) => setAssignForm({ ...assignForm, monthlyRentFcfa: value })}
              />
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <Button
                type="button"
                variante="secondaire"
                onClick={() => {
                  setAssignForm(null);
                  setAssignError(null);
                }}
              >
                {t('properties.cancel')}
              </Button>
              <Button
                type="submit"
                chargement={isAssigning}
                texteChargement={t('properties.assigning')}
              >
                {t('properties.assignConfirm')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={historySpace !== null}
        titre={t('properties.priceHistoryTitle', { code: historySpace?.code ?? '' })}
        closeLabel={t('properties.close')}
        onClose={() => setHistorySpace(null)}
      >
        <div className="grid gap-4">
          <p className="text-aide text-encre-douce">{t('properties.priceHistorySubtitle')}</p>
          <DataTable
            rows={historyRows}
            columns={historyColumns}
            getRowKey={(row) => row.id}
            caption={t('properties.priceHistoryTitle', { code: historySpace?.code ?? '' })}
            labels={{
              ...tableLabels,
              emptyTitle: t('properties.priceHistory'),
              emptyText: t('properties.priceHistoryEmpty'),
            }}
          />
          <Button variante="secondaire" onClick={() => setHistorySpace(null)}>
            {t('properties.close')}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={archiveTarget !== null}
        titre={t('properties.archiveDialogTitle')}
        message={t('properties.archiveDialogMessage', { label: archiveTarget?.label ?? '' })}
        confirmation={t('properties.archive')}
        annulation={t('properties.cancel')}
        closeLabel={t('properties.close')}
        danger
        chargement={isSaving}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => void archiveCurrent()}
      />
    </div>
  );
}
