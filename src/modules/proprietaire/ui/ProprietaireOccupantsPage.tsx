import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  MessageCircle,
  Power,
  RefreshCw,
  Send,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Lease, Occupant, Space, SupportedLocale } from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort, SetupPort } from '@core/contracts/ports';
import { formatLocalizedDate, getActiveLocale } from '@core/i18n';
import {
  AmountField,
  Badge,
  Button,
  Card,
  DataTable,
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
import {
  assignAttachedOccupantToSpace,
  createAttachedOccupant,
  findDuplicateOccupant,
  isValidSenegalPhone,
  loadSpaceInvite,
  loadSpecialRentNotes,
  recordInviteUsage,
  releaseOccupiedSpace,
  renewSpaceInvite,
  toggleSpaceInviteActive,
  type SpaceInviteState,
  type SpecialRentNote,
} from '../domain/invitation-occupants';
import { OWNER_ICON_BUTTON, OwnerPageHeader } from './OwnerPageHeader';

interface OccupantRow {
  occupant: Occupant;
  activeLease: Lease | null;
  space: Space | null;
  specialRent: SpecialRentNote | null;
  phoneValid: boolean;
}

export interface ProprietaireOccupantsPageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
}

export function ProprietaireOccupantsPage({
  ctx,
  setupPort,
  leasesPort,
}: ProprietaireOccupantsPageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const activeLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const tenantKey = ctx.tenantId ?? 'default';

  const [occupants, setOccupants] = useState<Occupant[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [specialNotes, setSpecialNotes] = useState<Record<string, SpecialRentNote>>({});
  const [invite, setInvite] = useState<SpaceInviteState>(() => loadSpaceInvite(tenantKey));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'list' | 'invite'>('list');

  // Modal création occupant (#2) + attribution directe d'un local disponible (#3)
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: '',
    phone: '+221 ',
    nationalId: '',
    activity: '',
    preferredLocale: 'fr' as SupportedLocale,
    spaceId: '',
    startDate: new Date().toISOString().slice(0, 10),
    monthlyRentFcfa: null as number | null,
    specialRentReason: '',
  });
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Modal attribution local (#3)
  const [assignTarget, setAssignTarget] = useState<Occupant | null>(null);
  const [assignSpaceId, setAssignSpaceId] = useState('');
  const [assignStartDate, setAssignStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [assignRent, setAssignRent] = useState<number | null>(null);
  const [assignSpecialReason, setAssignSpecialReason] = useState('');
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);

  // Modal libération local (#4)
  const [releaseTarget, setReleaseTarget] = useState<{
    occupant: Occupant;
    lease: Lease;
    space: Space;
  } | null>(null);
  const [releaseDate, setReleaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [releaseReason, setReleaseReason] = useState('');
  const [releasing, setReleasing] = useState(false);

  async function refresh() {
    const [occData, leaseData, spaceData] = await Promise.all([
      leasesPort.listOccupants(ctx),
      leasesPort.listLeases(ctx),
      setupPort.listSpaces(ctx),
    ]);
    setOccupants(occData);
    setLeases(leaseData);
    setSpaces(spaceData);
    setSpecialNotes(loadSpecialRentNotes(tenantKey));
    setInvite(loadSpaceInvite(tenantKey));
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void refresh()
      .catch(() => {
        if (active) setError(t('occupants.loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const availableSpaces = useMemo(() => {
    const activeSpaceIds = new Set(leases.filter((l) => l.status === 'ACTIVE').map((l) => l.spaceId));
    return spaces.filter((s) => s.occupancyStatus === 'AVAILABLE' && !activeSpaceIds.has(s.id));
  }, [spaces, leases]);

  const rows = useMemo<OccupantRow[]>(() => {
    const spaceById = new Map(spaces.map((s) => [s.id, s]));
    const activeLeaseByOccupant = new Map<string, Lease>();
    for (const lease of leases) {
      if (lease.status === 'ACTIVE') activeLeaseByOccupant.set(lease.occupantId, lease);
    }
    return occupants.map((occupant) => {
      const activeLease = activeLeaseByOccupant.get(occupant.id) ?? null;
      const space = activeLease ? (spaceById.get(activeLease.spaceId) ?? null) : null;
      const specialRent = activeLease ? (specialNotes[activeLease.id] ?? null) : null;
      return {
        occupant,
        activeLease,
        space,
        specialRent,
        phoneValid: isValidSenegalPhone(occupant.phone),
      };
    });
  }, [occupants, leases, spaces, specialNotes]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      `${row.occupant.fullName} ${row.occupant.phone} ${row.occupant.nationalId} ${row.space?.code ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [rows, query]);

  // Détection immédiate de doublon pendant la saisie (#2)
  const liveDuplicate = useMemo(() => {
    if (!createOpen) return null;
    if (!createForm.phone.replace(/\D/g, '') && !createForm.nationalId.trim()) return null;
    return findDuplicateOccupant(occupants, createForm.phone, createForm.nationalId);
  }, [createOpen, occupants, createForm.phone, createForm.nationalId]);

  const selectedCreateSpace = useMemo(
    () => availableSpaces.find((s) => s.id === createForm.spaceId) ?? null,
    [availableSpaces, createForm.spaceId]
  );
  const isCreateSpecialRent =
    selectedCreateSpace !== null &&
    createForm.monthlyRentFcfa !== null &&
    createForm.monthlyRentFcfa !== selectedCreateSpace.monthlyRentFcfa;

  const selectedAssignSpace = useMemo(
    () => availableSpaces.find((s) => s.id === assignSpaceId) ?? null,
    [availableSpaces, assignSpaceId]
  );
  const isSpecialRent =
    selectedAssignSpace !== null &&
    assignRent !== null &&
    assignRent !== selectedAssignSpace.monthlyRentFcfa;

  function openAssignFor(occupant: Occupant) {
    const firstSpace = availableSpaces[0] ?? null;
    setAssignTarget(occupant);
    setAssignSpaceId(firstSpace?.id ?? '');
    setAssignStartDate(new Date().toISOString().slice(0, 10));
    setAssignRent(firstSpace ? firstSpace.monthlyRentFcfa : null);
    setAssignSpecialReason('');
    setAssignError(null);
  }

  async function handleCreateOccupant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    setError(null);
    setNotice(null);

    if (!isValidSenegalPhone(createForm.phone)) {
      setCreateError(t('occupants.phoneInvalid'));
      return;
    }
    if (liveDuplicate) {
      setCreateError(t('occupants.duplicateAlert', { name: liveDuplicate.fullName }));
      return;
    }
    if (selectedCreateSpace) {
      if (createForm.monthlyRentFcfa === null || createForm.monthlyRentFcfa <= 0) {
        setCreateError(t('properties.spaceRentRequired'));
        return;
      }
      if (isCreateSpecialRent && !createForm.specialRentReason.trim()) {
        setCreateError(t('occupants.specialRentReasonRequired'));
        return;
      }
    }

    setCreating(true);
    try {
      const created = await createAttachedOccupant(ctx, occupants, createForm);
      if (selectedCreateSpace && createForm.monthlyRentFcfa) {
        await assignAttachedOccupantToSpace(ctx, setupPort, leases, {
          occupant: created,
          space: selectedCreateSpace,
          startDate: createForm.startDate,
          monthlyRentFcfa: createForm.monthlyRentFcfa,
          specialRentReason: createForm.specialRentReason,
        });
      }
      if (invite.active) {
        setInvite(recordInviteUsage(tenantKey, invite, created.fullName, created.phone));
      }
      await refresh();
      setCreateOpen(false);
      setCreateForm({
        fullName: '',
        phone: '+221 ',
        nationalId: '',
        activity: '',
        preferredLocale: 'fr',
        spaceId: '',
        startDate: new Date().toISOString().slice(0, 10),
        monthlyRentFcfa: null,
        specialRentReason: '',
      });
      setNotice(
        selectedCreateSpace
          ? t('occupants.assignSuccess', { code: selectedCreateSpace.code, name: created.fullName })
          : t('occupants.createSuccess', { name: created.fullName })
      );
    } catch (reason) {
      const msg = reason instanceof Error ? reason.message : '';
      if (msg.startsWith('DUPLICATE_OCCUPANT:')) {
        setCreateError(t('occupants.duplicateAlert', { name: msg.split(':')[1] ?? '' }));
      } else {
        setCreateError(t('occupants.phoneInvalid'));
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleAssignSpace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assignTarget || !selectedAssignSpace) return;
    setAssignError(null);

    if (assignRent === null || assignRent <= 0) {
      setAssignError(t('properties.spaceRentRequired'));
      return;
    }
    if (isSpecialRent && !assignSpecialReason.trim()) {
      setAssignError(t('occupants.specialRentReasonRequired'));
      return;
    }

    setAssigning(true);
    try {
      const res = await assignAttachedOccupantToSpace(ctx, setupPort, leases, {
        occupant: assignTarget,
        space: selectedAssignSpace,
        startDate: assignStartDate,
        monthlyRentFcfa: assignRent,
        specialRentReason: assignSpecialReason,
      });
      await refresh();
      setAssignTarget(null);
      setNotice(t('occupants.assignSuccess', { code: res.space.code, name: assignTarget.fullName }));
    } catch (reason) {
      const msg = reason instanceof Error ? reason.message : '';
      if (msg === 'SPACE_ALREADY_OCCUPIED') {
        setAssignError(t('occupants.spaceAlreadyOccupied'));
      } else if (msg === 'SPECIAL_RENT_REASON_REQUIRED') {
        setAssignError(t('occupants.specialRentReasonRequired'));
      } else {
        setAssignError(msg || t('properties.saveError'));
      }
    } finally {
      setAssigning(false);
    }
  }

  async function handleReleaseSpace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!releaseTarget) return;
    setReleasing(true);
    setError(null);
    setNotice(null);
    try {
      await releaseOccupiedSpace(ctx, setupPort, {
        space: releaseTarget.space,
        activeLease: releaseTarget.lease,
        releaseDate,
        reason: releaseReason,
      });
      await refresh();
      setNotice(t('occupants.releaseSuccess', { code: releaseTarget.space.code }));
      setReleaseTarget(null);
      setReleaseReason('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('properties.saveError'));
    } finally {
      setReleasing(false);
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(invite.code);
      setNotice(t('occupants.inviteCopied'));
    } catch {
      setNotice(invite.code);
    }
  }

  const shareText = t('occupants.inviteShareText', { code: invite.code });
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const smsShareUrl = `sms:?body=${encodeURIComponent(shareText)}`;

  const columns = useMemo<DataTableColumn<OccupantRow>[]>(
    () => [
      {
        key: 'occupant',
        header: t('occupants.colOccupant'),
        mobileRole: 'title',
        sortValue: (row) => row.occupant.fullName,
        render: (row) => (
          <div>
            <p className="font-bold text-primaire">{row.occupant.fullName}</p>
            <p className="text-aide text-encre-douce">
              {row.occupant.activity} · {row.occupant.nationalId}
            </p>
          </div>
        ),
      },
      {
        key: 'phone',
        header: t('occupants.colPhone'),
        render: (row) => (
          <div className="space-y-1">
            <p className="font-semibold text-encre">{row.occupant.phone}</p>
            {row.phoneValid && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-succes-texte">
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>{t('occupants.phoneVerified')}</span>
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'space',
        header: t('occupants.colSpace'),
        render: (row) =>
          row.space ? (
            <div className="space-y-1">
              <Badge statut="nouveau">{row.space.code}</Badge>
              {row.specialRent && (
                <p className="text-xs text-encre-douce" title={row.specialRent.reason}>
                  {t('occupants.specialRentTag')} : {row.specialRent.reason}
                </p>
              )}
            </div>
          ) : (
            <span className="text-aide text-encre-douce">{t('occupants.noSpaceAssigned')}</span>
          ),
      },
      {
        key: 'rent',
        header: t('occupants.colRent'),
        align: 'right',
        mobileRole: 'amount',
        render: (row) =>
          row.activeLease ? (
            <span className="font-extrabold tabular-nums text-primaire">
              {formatMontant(row.activeLease.monthlyRentFcfa)}
            </span>
          ) : (
            <span className="text-aide text-encre-douce">—</span>
          ),
      },
      {
        key: 'actions',
        header: t('occupants.colActions'),
        mobileRole: 'action',
        render: (row) => (
          <div className="flex items-center gap-2">
            {!row.activeLease ? (
              <button
                type="button"
                disabled={availableSpaces.length === 0}
                aria-label={t('occupants.assignAction')}
                title={
                  availableSpaces.length === 0
                    ? t('occupants.noAvailableSpaces')
                    : t('occupants.assignAction')
                }
                onClick={() => openAssignFor(row.occupant)}
                className="inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100 disabled:cursor-not-allowed disabled:bg-desactive disabled:text-desactive-texte"
              >
                <KeyRound size={18} aria-hidden="true" />
              </button>
            ) : (
              row.space && (
                <button
                  type="button"
                  aria-label={t('occupants.releaseAction')}
                  title={t('occupants.releaseAction')}
                  onClick={() => {
                    setReleaseDate(new Date().toISOString().slice(0, 10));
                    setReleaseReason('');
                    setReleaseTarget({
                      occupant: row.occupant,
                      lease: row.activeLease!,
                      space: row.space!,
                    });
                  }}
                  className="inline-flex size-11 items-center justify-center rounded-bouton bg-alerte-doux text-alerte transition hover:bg-corail-100"
                >
                  <LogOut size={18} aria-hidden="true" />
                </button>
              )
            )}
          </div>
        ),
      },
    ],
    [t, availableSpaces]
  );

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <p className="text-aide font-semibold text-encre-douce">{t('occupants.loading')}</p>
        <Skeleton forme="carte" className="h-44" />
        <Skeleton forme="carte" className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OwnerPageHeader
        icon={Users}
        title={t('occupants.title')}
        subtitle={t('occupants.subtitle')}
        actions={
          <Button
            taille="compact"
            icone="plus"
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
          >
            {t('occupants.addOccupant')}
          </Button>
        }
      />

      {error && <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>{error}</Message>}
      {notice && <Message ton="succes" titre={tCommon('feedback.successTitle')}>{notice}</Message>}

      <Tabs
        label={t('occupants.title')}
        actif={activeTab}
        onChange={(id) => setActiveTab(id as 'list' | 'invite')}
        items={[
          {
            id: 'list',
            libelle: `${t('occupants.tabList')} (${rows.length})`,
            icone: 'accueil',
            contenu: (
              <div className="space-y-4">
                <Card className="border border-bordure p-4">
                  <SearchField
                    libelle={t('occupants.searchLabel')}
                    placeholder={t('occupants.searchPlaceholder')}
                    value={query}
                    onChange={setQuery}
                    onClear={() => setQuery('')}
                  />
                </Card>

                <DataTable
                  rows={filteredRows}
                  columns={columns}
                  getRowKey={(row) => row.occupant.id}
                  caption={t('occupants.tabList')}
                  pageSize={8}
                  labels={{
                    emptyTitle: t('occupants.tabList'),
                    emptyText: t('occupants.noSpaceAssigned'),
                  }}
                />
              </div>
            ),
          },
          {
            id: 'invite',
            libelle: t('occupants.tabInvite'),
            icone: 'biens',
            contenu: (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <Card className="space-y-5 border border-bordure bg-carte p-5 shadow-carte">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-titre-3 font-bold text-primaire">
                      {t('occupants.inviteCardTitle')}
                    </h2>
                    <Badge statut={invite.active ? 'paye' : 'retard'}>
                      {invite.active ? t('occupants.inviteActive') : t('occupants.inviteInactive')}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-carte border border-bordure bg-glace-50 px-4 py-4">
                    <span className="font-mono text-titre-2 font-extrabold tracking-widest text-primaire">
                      {invite.code}
                    </span>
                    <button
                      type="button"
                      aria-label={t('occupants.inviteCopy')}
                      title={t('occupants.inviteCopy')}
                      onClick={() => void handleCopyCode()}
                      className={OWNER_ICON_BUTTON}
                    >
                      <Copy size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('occupants.inviteShareWhatsApp')}
                      title={t('occupants.inviteShareWhatsApp')}
                      className={`inline-flex size-11 items-center justify-center rounded-bouton bg-succes-doux text-succes-texte transition hover:bg-menthe-100 ${
                        !invite.active ? 'pointer-events-none opacity-40' : ''
                      }`}
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                    </a>
                    <a
                      href={smsShareUrl}
                      aria-label={t('occupants.inviteShareSms')}
                      title={t('occupants.inviteShareSms')}
                      className={`${OWNER_ICON_BUTTON} ${!invite.active ? 'pointer-events-none opacity-40' : ''}`}
                    >
                      <Send size={18} aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      aria-label={t('occupants.inviteRenew')}
                      title={t('occupants.inviteRenew')}
                      onClick={() => {
                        setInvite(renewSpaceInvite(tenantKey, invite));
                        setNotice(t('occupants.inviteRenew'));
                      }}
                      className={OWNER_ICON_BUTTON}
                    >
                      <RefreshCw size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={
                        invite.active ? t('occupants.inviteDisable') : t('occupants.inviteEnable')
                      }
                      title={
                        invite.active ? t('occupants.inviteDisable') : t('occupants.inviteEnable')
                      }
                      onClick={() => setInvite(toggleSpaceInviteActive(tenantKey, invite))}
                      className={`inline-flex size-11 items-center justify-center rounded-bouton transition ${
                        invite.active
                          ? 'bg-alerte-doux text-alerte hover:bg-corail-100'
                          : 'bg-succes-doux text-succes-texte hover:bg-menthe-100'
                      }`}
                    >
                      <Power size={18} aria-hidden="true" />
                    </button>
                  </div>
                </Card>

                <Card className="space-y-4 border border-bordure bg-carte p-5 shadow-carte">
                  <h2 className="text-titre-3 font-bold text-primaire">
                    {t('occupants.inviteUsagesTitle')} ({invite.usages.length})
                  </h2>
                  {invite.usages.length === 0 ? (
                    <p className="text-aide text-encre-douce">{t('occupants.inviteUsagesEmpty')}</p>
                  ) : (
                    <ul className="divide-y divide-bordure">
                      {invite.usages.map((usage) => (
                        <li key={usage.id} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-encre">{usage.occupantName}</p>
                            <p className="text-aide text-encre-douce">{usage.phone}</p>
                          </div>
                          <span className="shrink-0 text-xs text-encre-douce">
                            {formatLocalizedDate(usage.usedAt, { dateStyle: 'medium' }, activeLocale)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            ),
          },
        ]}
      />

      {/* Modal #2 : Rattacher un occupant (+221 vérifié + alerte doublon immédiate) */}
      <Modal
        open={createOpen}
        titre={t('occupants.createModalTitle')}
        closeLabel={t('properties.close')}
        onClose={() => !creating && setCreateOpen(false)}
      >
        <form onSubmit={(event) => void handleCreateOccupant(event)} className="grid gap-3">
          {createError && (
            <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
              {createError}
            </Message>
          )}
          {liveDuplicate && !createError && (
            <Message ton="attente" titre={t('occupants.duplicateAlert', { name: liveDuplicate.fullName })} />
          )}
          <Field
            libelle={t('properties.tenantFullName')}
            placeholder={t('properties.tenantFullNamePlaceholder')}
            required
            maxLength={100}
            value={createForm.fullName}
            onChange={(event) => setCreateForm({ ...createForm, fullName: event.target.value })}
          />
          <Field
            libelle={t('occupants.colPhone')}
            placeholder="+221 77 123 45 67"
            required
            maxLength={30}
            value={createForm.phone}
            onChange={(event) => setCreateForm({ ...createForm, phone: event.target.value })}
          />
          <Field
            libelle={t('properties.tenantNationalId')}
            placeholder={t('properties.tenantNationalIdPlaceholder')}
            required
            maxLength={50}
            value={createForm.nationalId}
            onChange={(event) => setCreateForm({ ...createForm, nationalId: event.target.value })}
          />
          <Field
            libelle={t('properties.tenantActivity')}
            placeholder={t('properties.tenantActivityPlaceholder')}
            required
            maxLength={80}
            value={createForm.activity}
            onChange={(event) => setCreateForm({ ...createForm, activity: event.target.value })}
          />
          <SelectField
            libelle={t('properties.tenantLocale')}
            value={createForm.preferredLocale}
            onChange={(event) =>
              setCreateForm({
                ...createForm,
                preferredLocale: event.target.value as SupportedLocale,
              })
            }
            options={[
              { valeur: 'fr', libelle: 'Français' },
              { valeur: 'wo', libelle: 'Wolof' },
            ]}
          />
          <SelectField
            libelle={t('occupants.selectSpaceLabel')}
            value={createForm.spaceId}
            onChange={(event) => {
              const nextId = event.target.value;
              const found = availableSpaces.find((s) => s.id === nextId) ?? null;
              setCreateForm({
                ...createForm,
                spaceId: nextId,
                monthlyRentFcfa: found ? found.monthlyRentFcfa : null,
                specialRentReason: '',
              });
            }}
            options={[
              {
                valeur: '',
                libelle:
                  availableSpaces.length === 0
                    ? t('occupants.noAvailableSpaces')
                    : t('occupants.noSpaceAssigned'),
              },
              ...availableSpaces.map((s) => ({
                valeur: s.id,
                libelle: `${s.code} · ${s.category} (${formatMontant(s.monthlyRentFcfa)})`,
              })),
            ]}
          />
          {selectedCreateSpace && (
            <>
              <Field
                type="date"
                libelle={t('properties.leaseStartDate')}
                required
                value={createForm.startDate}
                onChange={(event) => setCreateForm({ ...createForm, startDate: event.target.value })}
              />
              <AmountField
                libelle={t('properties.leaseRentLabel')}
                valeur={createForm.monthlyRentFcfa}
                onChange={(val) => setCreateForm({ ...createForm, monthlyRentFcfa: val })}
              />
              {isCreateSpecialRent && (
                <Field
                  libelle={t('occupants.specialRentReasonLabel')}
                  placeholder={t('occupants.specialRentReasonPlaceholder')}
                  required
                  maxLength={140}
                  value={createForm.specialRentReason}
                  onChange={(event) =>
                    setCreateForm({ ...createForm, specialRentReason: event.target.value })
                  }
                />
              )}
            </>
          )}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              taille="compact"
              variante="secondaire"
              onClick={() => setCreateOpen(false)}
            >
              {t('properties.cancel')}
            </Button>
            <Button
              type="submit"
              taille="compact"
              disabled={Boolean(liveDuplicate)}
              chargement={creating}
              texteChargement={t('properties.saving')}
            >
              <span className="inline-flex items-center gap-1.5">
                <UserPlus size={16} aria-hidden="true" />
                <span>{t('properties.save')}</span>
              </span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal #3 : Attribution d'un local Disponible + loyer spécial avec motif */}
      <Modal
        open={assignTarget !== null}
        titre={assignTarget ? t('occupants.assignModalTitle', { name: assignTarget.fullName }) : ''}
        closeLabel={t('properties.close')}
        onClose={() => !assigning && setAssignTarget(null)}
      >
        {assignTarget && (
          <form onSubmit={(event) => void handleAssignSpace(event)} className="grid gap-3">
            {assignError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {assignError}
              </Message>
            )}
            <SelectField
              libelle={t('occupants.selectSpaceLabel')}
              value={assignSpaceId}
              onChange={(event) => {
                const nextId = event.target.value;
                setAssignSpaceId(nextId);
                const found = availableSpaces.find((s) => s.id === nextId);
                if (found) setAssignRent(found.monthlyRentFcfa);
              }}
              options={availableSpaces.map((s) => ({
                valeur: s.id,
                libelle: `${s.code} · ${s.category} (${formatMontant(s.monthlyRentFcfa)})`,
              }))}
            />
            {selectedAssignSpace && (
              <p className="text-xs font-medium text-encre-douce">
                {t('occupants.referenceRentNote', {
                  amount: formatMontant(selectedAssignSpace.monthlyRentFcfa),
                })}
              </p>
            )}
            <Field
              type="date"
              libelle={t('properties.leaseStartDate')}
              required
              value={assignStartDate}
              onChange={(event) => setAssignStartDate(event.target.value)}
            />
            <AmountField
              libelle={t('properties.leaseRentLabel')}
              valeur={assignRent}
              onChange={setAssignRent}
            />
            {isSpecialRent && (
              <Field
                libelle={t('occupants.specialRentReasonLabel')}
                placeholder={t('occupants.specialRentReasonPlaceholder')}
                required
                maxLength={140}
                value={assignSpecialReason}
                onChange={(event) => setAssignSpecialReason(event.target.value)}
              />
            )}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                type="button"
                taille="compact"
                variante="secondaire"
                onClick={() => setAssignTarget(null)}
              >
                {t('properties.cancel')}
              </Button>
              <Button
                type="submit"
                taille="compact"
                chargement={assigning}
                texteChargement={t('properties.assigning')}
              >
                {t('occupants.assignAction')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal #4 : Libération du local sans mélanger les loyers */}
      <Modal
        open={releaseTarget !== null}
        titre={releaseTarget ? t('occupants.releaseModalTitle', { code: releaseTarget.space.code }) : ''}
        closeLabel={t('properties.close')}
        onClose={() => !releasing && setReleaseTarget(null)}
      >
        {releaseTarget && (
          <form onSubmit={(event) => void handleReleaseSpace(event)} className="grid gap-3">
            <Message
              ton="attente"
              titre={t('occupants.releaseModalWarning', { name: releaseTarget.occupant.fullName })}
            />
            <Field
              type="date"
              libelle={t('occupants.releaseDateLabel')}
              required
              value={releaseDate}
              onChange={(event) => setReleaseDate(event.target.value)}
            />
            <Field
              libelle={t('occupants.releaseReasonLabel')}
              placeholder={t('occupants.releaseReasonPlaceholder')}
              maxLength={140}
              value={releaseReason}
              onChange={(event) => setReleaseReason(event.target.value)}
            />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                type="button"
                taille="compact"
                variante="secondaire"
                onClick={() => setReleaseTarget(null)}
              >
                {t('properties.cancel')}
              </Button>
              <Button
                type="submit"
                taille="compact"
                chargement={releasing}
                texteChargement={t('properties.saving')}
              >
                {t('occupants.releaseConfirm')}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
