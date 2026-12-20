import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Building2, History, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Site, Space, SpacePriceHistoryEntry, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext, SetupPort } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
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
};
type StatusFilter = 'ALL' | Space['occupancyStatus'];
type EditorKind = 'site' | 'zone' | 'space';
type EditorForm = {
  kind: EditorKind;
  id?: string;
  name: string;
  city: string;
  siteId: string;
  zoneId: string;
  code: string;
  category: string;
  monthlyRentFcfa: number | null;
  occupancyStatus: Space['occupancyStatus'];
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
}

export function ProprietaireBiensPage({ ctx, setupPort }: ProprietaireBiensPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();

  const [data, setData] = useState<PropertyData | null>(null);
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
  const [historySpace, setHistorySpace] = useState<Space | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null);

  async function refresh() {
    const [sites, zones, spaces, priceHistory] = await Promise.all([
      setupPort.listSites(ctx),
      setupPort.listZones(ctx),
      setupPort.listSpaces(ctx),
      setupPort.listSpacePriceHistory(ctx),
    ]);
    setData({ sites, zones, spaces, priceHistory });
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
      siteId: data?.sites[0]?.id ?? '',
      zoneId: data?.zones[0]?.id ?? '',
      code: '',
      category: '',
      monthlyRentFcfa: null,
      occupancyStatus: 'AVAILABLE',
    };
    if (kind === 'site') {
      const site = value as Site | undefined;
      setEditor({ ...base, id: site?.id, name: site?.name ?? '', city: site?.city ?? '' });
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
        if (editor.id) await setupPort.updateSite(ctx, editor.id, input);
        else await setupPort.createSite(ctx, input);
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
        render: (row) => (
          <Badge statut={SPACE_BADGE_STATUS[row.space.occupancyStatus]}>
            {statusLabels[row.space.occupancyStatus]}
          </Badge>
        ),
      },
      {
        key: 'actions',
        header: t('properties.actionsColumn'),
        mobileRole: 'action',
        render: (row) => (
          <div className="flex flex-wrap gap-2">
            <Button
              taille="compact"
              variante="secondaire"
              icone="historique"
              onClick={() => setHistorySpace(row.space)}
            >
              {t('properties.priceHistory')} ({row.historyCount})
            </Button>
            <Button
              taille="compact"
              variante="discret"
              onClick={() => openEditor('space', row.space)}
            >
              {t('properties.edit')}
            </Button>
            <Button
              taille="compact"
              variante="discret"
              disabled={row.space.occupancyStatus === 'OCCUPIED'}
              onClick={() =>
                setArchiveTarget({ kind: 'space', id: row.space.id, label: row.space.code })
              }
            >
              {t('properties.archive')}
            </Button>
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
      {tree.map(({ site, zones }) => (
        <Card as="article" key={site.id} className="overflow-hidden p-0">
          <header className="flex flex-wrap items-center gap-3 border-b border-bordure bg-glace-50 p-4">
            <span className="rounded-xl bg-accent-doux p-2.5 text-primaire" aria-hidden="true">
              <Building2 size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-titre-3 font-bold text-primaire">{site.name}</h2>
              <p className="mt-0.5 flex items-center gap-1 text-aide text-encre-douce">
                <MapPin size={15} aria-hidden="true" />
                <span>{site.city}</span>
              </p>
            </div>
            <span className="rounded-full bg-carte px-3 py-1 text-aide font-semibold text-encre-douce">
              {t('properties.zoneCount', { count: zones.length })}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button taille="compact" variante="secondaire" icone="plus" onClick={() => openEditor('zone', undefined, site.id)}>
                {t('properties.addZone')}
              </Button>
              <Button taille="compact" variante="discret" onClick={() => openEditor('site', site)}>
                {t('properties.edit')}
              </Button>
              <Button
                taille="compact"
                variante="discret"
                disabled={data?.zones.some((zone) => zone.siteId === site.id) ?? false}
                title={(data?.zones.some((zone) => zone.siteId === site.id) ?? false) ? t('properties.archiveSiteHint') : undefined}
                onClick={() => setArchiveTarget({ kind: 'site', id: site.id, label: site.name })}
              >
                {t('properties.archive')}
              </Button>
            </div>
          </header>

          <div className="space-y-4 p-4">
            {zones.length === 0 ? (
              <p className="rounded-petit bg-fond p-3 text-aide text-encre-douce">
                {t('properties.emptyZoneFiltered')}
              </p>
            ) : (
              zones.map(({ zone, spaces }) => (
                <section key={zone.id} aria-label={`${t('properties.zone')} ${zone.name}`}>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h3 className="mr-auto text-corps-fort font-bold text-encre">{zone.name}</h3>
                    <span className="text-aide font-medium text-encre-douce">
                      {t('properties.spaceCount', { count: spaces.length })}
                    </span>
                    <Button taille="compact" variante="secondaire" icone="plus" onClick={() => openEditor('space', undefined, zone.id)}>
                      {t('properties.addSpace')}
                    </Button>
                    <Button taille="compact" variante="discret" onClick={() => openEditor('zone', zone)}>
                      {t('properties.edit')}
                    </Button>
                    <Button
                      taille="compact"
                      variante="discret"
                      disabled={data?.spaces.some((space) => space.zoneId === zone.id) ?? false}
                      title={(data?.spaces.some((space) => space.zoneId === zone.id) ?? false) ? t('properties.archiveZoneHint') : undefined}
                      onClick={() => setArchiveTarget({ kind: 'zone', id: zone.id, label: zone.name })}
                    >
                      {t('properties.archive')}
                    </Button>
                  </div>

                  {spaces.length === 0 ? (
                    <p className="rounded-petit bg-fond p-3 text-aide text-encre-douce">
                      {t('properties.emptyZoneFiltered')}
                    </p>
                  ) : (
                    <ul className="divide-y divide-bordure rounded-carte border border-bordure bg-carte">
                      {spaces.map((space) => {
                        const historyCount =
                          data?.priceHistory.filter((entry) => entry.spaceId === space.id).length ?? 0;
                        return (
                          <li
                            key={space.id}
                            className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                          >
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <p className="text-corps-fort font-bold text-primaire">{space.code}</p>
                                <span className="text-aide text-encre-douce">· {space.category}</span>
                                <Badge statut={SPACE_BADGE_STATUS[space.occupancyStatus]}>
                                  {statusLabels[space.occupancyStatus]}
                                </Badge>
                              </div>
                              <p className="text-corps text-encre">
                                {t('properties.referenceRent')} :{' '}
                                <strong className="font-extrabold tabular-nums text-primaire">
                                  {formatMontant(space.monthlyRentFcfa)}
                                </strong>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                taille="compact"
                                variante="secondaire"
                                onClick={() => setHistorySpace(space)}
                              >
                                <History size={18} aria-hidden="true" />
                                <span>
                                  {t('properties.priceHistory')} ({historyCount})
                                </span>
                              </Button>
                              <Button taille="compact" variante="discret" onClick={() => openEditor('space', space)}>
                                {t('properties.edit')}
                              </Button>
                              <Button
                                taille="compact"
                                variante="discret"
                                disabled={space.occupancyStatus === 'OCCUPIED'}
                                title={space.occupancyStatus === 'OCCUPIED' ? t('properties.archiveSpaceHint') : undefined}
                                onClick={() =>
                                  setArchiveTarget({ kind: 'space', id: space.id, label: space.code })
                                }
                              >
                                {t('properties.archive')}
                              </Button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              ))
            )}
          </div>
        </Card>
      ))}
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
