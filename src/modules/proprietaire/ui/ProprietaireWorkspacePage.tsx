import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { LucideIcon } from 'lucide-react';
import {
  BellRing,
  Building2,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { SupportedLocale } from '@core/contracts/domain-types';
import type {
  AuditPort,
  ExecutionContext,
  IncidentPort,
  OccupantLeasePort,
  PaymentPort,
  SetupPort,
} from '@core/contracts/ports';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import {
  getActivePortalAccount,
  loadPortalAccounts,
  updateAccountPassword,
  type PortalAccount,
} from '@modules/auth/portal/sms-auth-portal.service';
import { Button, Card, EmptyState, Field, LanguageSwitch, Message, Modal } from '@shared/design-system';
import { OWNER_PRIMARY_TABS, OwnerLiquidNav } from './OwnerLiquidNav';
import { ProprietaireBiensPage } from './ProprietaireBiensPage';
import { ProprietaireDashboardPage } from './ProprietaireDashboardPage';
import { ProprietaireEncaissementPage } from './ProprietaireEncaissementPage';
import { ProprietaireImportPage } from './ProprietaireImportPage';
import { ProprietaireLoyersPage } from './ProprietaireLoyersPage';
import { ProprietaireOccupantsPage } from './ProprietaireOccupantsPage';
import { ProprietaireRappelsPage } from './ProprietaireRappelsPage';
import { ProprietaireReclamationsPage } from './ProprietaireReclamationsPage';
import { ProprietaireReglesPage } from './ProprietaireReglesPage';
import { ProprietaireRetardsPage } from './ProprietaireRetardsPage';
import { ProprietaireSecuritePage } from './ProprietaireSecuritePage';

type HeaderSection = 'dashboard' | 'configuration' | 'biens' | 'echeances' | 'impayes';
type OwnerSection =
  | HeaderSection
  | 'occupants'
  | 'reclamations'
  | 'rappels'
  | 'regles'
  | 'encaissement'
  | 'import'
  | 'loyers'
  | 'retards'
  | 'securite';

type SidebarGroupKey = 'overview' | 'patrimoine' | 'finances';

const SIDEBAR_GROUPS: Array<{
  groupKey: SidebarGroupKey;
  items: Array<{
    id: OwnerSection;
    ready: boolean;
    icon: LucideIcon;
  }>;
}> = [
  {
    groupKey: 'overview',
    items: [
      { id: 'dashboard', ready: true, icon: LayoutDashboard },
      { id: 'reclamations', ready: true, icon: ClipboardCheck },
    ],
  },
  {
    groupKey: 'patrimoine',
    items: [
      { id: 'biens', ready: true, icon: Building2 },
      { id: 'occupants', ready: true, icon: Users },
      { id: 'regles', ready: true, icon: SlidersHorizontal },
      { id: 'import', ready: true, icon: FileSpreadsheet },
    ],
  },
  {
    groupKey: 'finances',
    items: [
      { id: 'loyers', ready: true, icon: Receipt },
      { id: 'retards', ready: true, icon: CalendarClock },
      { id: 'rappels', ready: true, icon: BellRing },
      { id: 'encaissement', ready: true, icon: Wallet },
      { id: 'securite', ready: true, icon: ShieldCheck },
    ],
  },
];

export interface ProprietaireWorkspacePageProps {
  ctx: ExecutionContext;
  setupPort: SetupPort;
  leasesPort: OccupantLeasePort;
  paymentsPort: PaymentPort;
  incidentsPort: IncidentPort;
  auditPort: AuditPort;
  ownerName: string;
  onLogout: () => void;
}

/**
 * Espace dédié au Propriétaire de local (isolé sous `src/modules/proprietaire/`).
 * Reprend l'architecture Sidebar rétractable + Header d'Amacodou (PR #3)
 * adaptée aux sections Propriétaire, avec FR/WO instantané et sans bandeau bac à sable.
 */
export function ProprietaireWorkspacePage({
  ctx,
  setupPort,
  leasesPort,
  paymentsPort,
  incidentsPort,
  auditPort,
  ownerName,
  onLogout,
}: ProprietaireWorkspacePageProps) {
  const { t, i18n } = useTranslation('proprietaire');
  const { t: tCommon } = useTranslation('common');
  const locale: SupportedLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const [section, setSection] = useState<OwnerSection>('dashboard');
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  type OwnerProfile = {
    fullName: string;
    phone: string;
    email: string;
    organization: string;
    nationalId: string;
  };

  const profileStorageKey = `samaplace:proprietaire:profile:v1:${ctx.tenantId ?? 'default'}`;
  const [profile, setProfile] = useState<OwnerProfile>(() => {
    const fallback: OwnerProfile = {
      fullName: ownerName,
      phone: '',
      email: '',
      organization: '',
      nationalId: '',
    };
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(profileStorageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<OwnerProfile>;
      return {
        fullName: parsed.fullName?.trim() || ownerName,
        phone: parsed.phone ?? '',
        email: parsed.email ?? '',
        organization: parsed.organization ?? '',
        nationalId: parsed.nationalId ?? '',
      };
    } catch {
      return fallback;
    }
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState<OwnerProfile>(profile);
  const [profileSaved, setProfileSaved] = useState(false);
  const [portalAccount, setPortalAccount] = useState<PortalAccount | null>(() =>
    getActivePortalAccount()
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    sessionStorage.removeItem('samaplace:next_route');
  }, []);

  const displayOwnerName = profile.fullName.trim() || ownerName;
  const allSidebarItems = SIDEBAR_GROUPS.flatMap((group) => group.items);
  const primaryMobileTabIds = new Set<string>(OWNER_PRIMARY_TABS.map((tab) => tab.id));
  const secondaryMobileItems = allSidebarItems.filter((item) => !primaryMobileTabIds.has(item.id));
  const toggleLabel = collapsed ? t('workspace.expandMenu') : t('workspace.collapseMenu');

  function openProfileModal() {
    setProfileDraft(profile);
    setProfileSaved(false);
    setPortalAccount(getActivePortalAccount());
    setCurrentPassword('');
    setNewPassword('');
    setPasswordError(null);
    setPasswordSaved(false);
    setProfileOpen(true);
  }

  function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!portalAccount) return;
    setPasswordError(null);
    setPasswordSaved(false);
    try {
      const { updated } = updateAccountPassword(
        loadPortalAccounts(),
        portalAccount.id,
        currentPassword,
        newPassword
      );
      setPortalAccount(updated);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordSaved(true);
    } catch (reason) {
      const code = reason instanceof Error ? reason.message : '';
      if (code === 'INVALID_CURRENT_PASSWORD') {
        setPasswordError(t('workspace.profile.passwordInvalidCurrent'));
      } else {
        setPasswordError(t('workspace.profile.passwordTooShort'));
      }
    }
  }

  function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: OwnerProfile = {
      fullName: profileDraft.fullName.trim() || ownerName,
      phone: profileDraft.phone.trim(),
      email: profileDraft.email.trim(),
      organization: profileDraft.organization.trim(),
      nationalId: profileDraft.nationalId.trim(),
    };
    setProfile(next);
    try {
      window.localStorage.setItem(profileStorageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setProfileSaved(true);
  }

  function selectSection(next: OwnerSection) {
    setSection(next);
    setMobileNavOpen(false);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-fond">
      <div className="flex min-h-0 flex-1">
        {/* Sidebar latérale rétractable (inspirée de AdminConsoleLayout) */}
        <aside
          className={`hidden h-full shrink-0 flex-col border-r border-bordure bg-carte transition-[width] duration-200 md:flex ${
            collapsed ? 'w-[5.5rem]' : 'w-64'
          }`}
        >
          <div
            className={`relative flex min-h-[76px] items-center border-b border-bordure ${
              collapsed ? 'justify-center px-2' : 'justify-between px-4'
            }`}
          >
            <button
              type="button"
              onClick={() => selectSection('biens')}
              aria-label={t('workspace.eyebrow')}
              className="flex min-w-0 items-center gap-2.5 text-primaire"
            >
              <img
                src="/apple-touch-icon.png"
                alt=""
                width="34"
                height="34"
                className="shrink-0 rounded-xl"
              />
              {!collapsed && (
                <span className="truncate text-base font-bold tracking-tight">SamaPlace</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={toggleLabel}
              aria-expanded={!collapsed}
              aria-controls="owner-sidebar-navigation"
              title={toggleLabel}
              className={`grid size-9 shrink-0 place-items-center rounded-xl text-encre-douce transition hover:bg-fond hover:text-encre focus-visible:outline-2 focus-visible:outline-primaire ${
                collapsed
                  ? 'absolute right-[-12px] top-1/2 -translate-y-1/2 rounded-full border border-bordure bg-carte shadow-sm'
                  : ''
              }`}
            >
              {collapsed ? (
                <PanelLeftOpen size={17} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={18} aria-hidden="true" />
              )}
            </button>
          </div>

          <nav
            id="owner-sidebar-navigation"
            aria-label={t('workspace.sidebarLabel')}
            className="flex-1 space-y-4 overflow-y-auto px-2 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SIDEBAR_GROUPS.map((group) => (
              <section key={group.groupKey} aria-label={t(`workspace.groups.${group.groupKey}`)}>
                {!collapsed && (
                  <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-encre-douce">
                    {t(`workspace.groups.${group.groupKey}`)}
                  </h2>
                )}
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const active = section === item.id;
                    const label = t(`workspace.sections.${item.id}`);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-label={label}
                          aria-current={active ? 'page' : undefined}
                          title={collapsed ? label : undefined}
                          onClick={() => selectSection(item.id)}
                          className={`group relative flex min-h-10 w-full items-center rounded-xl text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire ${
                            collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                          } ${
                            active
                              ? 'bg-accent-doux text-primaire'
                              : 'text-encre-douce hover:bg-fond hover:text-encre'
                          }`}
                        >
                          <ItemIcon size={19} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />
                          {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
                          {!collapsed && !item.ready && (
                            <span className="shrink-0 rounded-full bg-glace-50 px-2 py-0.5 text-[11px] font-semibold text-encre-douce">
                              {t('workspace.badgeSoon')}
                            </span>
                          )}
                          {collapsed && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-encre px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                            >
                              {label}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className="shrink-0 border-t border-bordure p-2">
            <button
              type="button"
              onClick={onLogout}
              aria-label={tCommon('nav.logout')}
              title={collapsed ? tCommon('nav.logout') : undefined}
              className={`group relative flex min-h-10 w-full items-center rounded-xl text-left text-sm font-semibold text-alerte transition-colors hover:bg-alerte-doux focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alerte ${
                collapsed ? 'justify-center px-0' : 'gap-3 px-3'
              }`}
            >
              <LogOut size={19} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />
              {!collapsed && <span className="min-w-0 flex-1 truncate">{tCommon('nav.logout')}</span>}
              {collapsed && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-encre px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {tCommon('nav.logout')}
                </span>
              )}
            </button>
          </div>
        </aside>

        {/* Colonne droite : Header épuré + Contenu */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="z-30 shrink-0 border-b border-bordure bg-carte/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex min-h-10 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((value) => !value)}
                  aria-expanded={mobileNavOpen}
                  aria-controls="owner-mobile-navigation"
                  aria-label={mobileNavOpen ? t('workspace.closeMenu') : t('workspace.openMenu')}
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-bordure text-encre md:hidden"
                >
                  {mobileNavOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  onClick={() => selectSection('biens')}
                  className="flex shrink-0 items-center gap-2 text-sm font-bold text-primaire md:hidden"
                >
                  <img src="/apple-touch-icon.png" alt="SamaPlace" width="28" height="28" />
                  <span>SamaPlace</span>
                </button>
                <span className="hidden truncate text-sm font-semibold text-encre md:inline">
                  {t('workspace.eyebrow')} · {t(`workspace.sections.${section}`)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openProfileModal}
                  aria-label={t('workspace.profile.editButton')}
                  title={t('workspace.profile.editButton')}
                  className="hidden max-w-56 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-primaire transition hover:bg-accent-doux lg:inline-flex"
                >
                  <span className="truncate">{displayOwnerName}</span>
                  <Pencil size={13} className="shrink-0" aria-hidden="true" />
                </button>
                <LanguageSwitch
                  value={locale}
                  onChange={switchAppLocale}
                  groupLabel={tCommon('lang.groupLabel')}
                  frLabel={tCommon('lang.fr')}
                  woLabel={tCommon('lang.wo')}
                />
              </div>
            </div>

            {mobileNavOpen && (
              <div id="owner-mobile-navigation" className="mt-3 border-t border-bordure pt-3 md:hidden">
                <nav aria-label={t('workspace.sidebarLabel')} className="flex flex-col space-y-1">
                  {secondaryMobileItems.map((item) => {
                    const ItemIcon = item.icon;
                    const active = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => selectSection(item.id)}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${
                          active
                            ? 'bg-accent-doux text-primaire'
                            : 'text-encre-douce hover:bg-fond hover:text-encre'
                        }`}
                      >
                        <ItemIcon size={18} className="shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{t(`workspace.sections.${item.id}`)}</span>
                        {!item.ready && (
                          <span className="shrink-0 rounded-full bg-glace-50 px-2 py-0.5 text-[11px] font-semibold text-encre-douce">
                            {t('workspace.badgeSoon')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
                <div className="mt-3 border-t border-bordure pt-2">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-alerte hover:bg-alerte-doux"
                  >
                    <LogOut size={18} aria-hidden="true" />
                    <span>{tCommon('nav.logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </header>

          <main className="mx-auto min-h-0 w-full max-w-[1600px] min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 pb-24 sm:p-6 sm:pb-24 md:pb-8 xl:p-8">
            {section === 'dashboard' ? (
              <ProprietaireDashboardPage
                ctx={ctx}
                setupPort={setupPort}
                leasesPort={leasesPort}
                paymentsPort={paymentsPort}
                incidentsPort={incidentsPort}
                auditPort={auditPort}
                onNavigate={(target) => selectSection(target)}
              />
            ) : section === 'biens' ? (
              <ProprietaireBiensPage ctx={ctx} setupPort={setupPort} leasesPort={leasesPort} />
            ) : section === 'occupants' ? (
              <ProprietaireOccupantsPage ctx={ctx} setupPort={setupPort} leasesPort={leasesPort} />
            ) : section === 'reclamations' ? (
              <ProprietaireReclamationsPage ctx={ctx} />
            ) : section === 'rappels' ? (
              <ProprietaireRappelsPage ctx={ctx} setupPort={setupPort} leasesPort={leasesPort} />
            ) : section === 'regles' ? (
              <ProprietaireReglesPage ctx={ctx} setupPort={setupPort} />
            ) : section === 'loyers' ? (
              <ProprietaireLoyersPage ctx={ctx} setupPort={setupPort} leasesPort={leasesPort} />
            ) : section === 'retards' ? (
              <ProprietaireRetardsPage
                ctx={ctx}
                setupPort={setupPort}
                leasesPort={leasesPort}
                paymentsPort={paymentsPort}
              />
            ) : section === 'encaissement' ? (
              <ProprietaireEncaissementPage
                ctx={ctx}
                setupPort={setupPort}
                onNavigate={(target) => selectSection(target)}
              />
            ) : section === 'import' ? (
              <ProprietaireImportPage ctx={ctx} setupPort={setupPort} />
            ) : section === 'securite' ? (
              <ProprietaireSecuritePage ctx={ctx} auditPort={auditPort} />
            ) : (
              <Card className="p-6">
                <EmptyState
                  icone="historique"
                  titre={`${t(`workspace.sections.${section}`)} — ${t('workspace.comingSoonTitle')}`}
                  texte={t('workspace.comingSoonBody')}
                  action={
                    <Button taille="compact" variante="secondaire" onClick={() => selectSection('biens')}>
                      {t('workspace.comingSoonAction')}
                    </Button>
                  }
                />
              </Card>
            )}
          </main>
        </div>
      </div>

      <OwnerLiquidNav
        activeSection={section}
        locale={locale}
        ariaLabel={t('workspace.navLabel')}
        onSelect={(id) => selectSection(id)}
      />

      <Modal
        open={profileOpen}
        titre={t('workspace.profile.modalTitle')}
        closeLabel={t('properties.close')}
        onClose={() => setProfileOpen(false)}
      >
        <form onSubmit={handleSaveProfile} className="grid gap-3">
          {profileSaved && (
            <Message ton="succes" titre={tCommon('feedback.successTitle')}>
              {t('workspace.profile.savedNotice')}
            </Message>
          )}
          <Field
            libelle={t('workspace.profile.fullName')}
            required
            maxLength={100}
            value={profileDraft.fullName}
            onChange={(event) => setProfileDraft({ ...profileDraft, fullName: event.target.value })}
          />
          <Field
            libelle={t('workspace.profile.phone')}
            maxLength={30}
            value={profileDraft.phone}
            onChange={(event) => setProfileDraft({ ...profileDraft, phone: event.target.value })}
          />
          <Field
            type="email"
            libelle={t('workspace.profile.email')}
            maxLength={120}
            value={profileDraft.email}
            onChange={(event) => setProfileDraft({ ...profileDraft, email: event.target.value })}
          />
          <Field
            libelle={t('workspace.profile.organization')}
            maxLength={100}
            value={profileDraft.organization}
            onChange={(event) => setProfileDraft({ ...profileDraft, organization: event.target.value })}
          />
          <Field
            libelle={t('workspace.profile.nationalId')}
            maxLength={50}
            value={profileDraft.nationalId}
            onChange={(event) => setProfileDraft({ ...profileDraft, nationalId: event.target.value })}
          />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button type="button" taille="compact" variante="secondaire" onClick={() => setProfileOpen(false)}>
              {t('workspace.profile.cancel')}
            </Button>
            <Button type="submit" taille="compact">
              {t('workspace.profile.save')}
            </Button>
          </div>
        </form>

        {portalAccount && (
          <form
            onSubmit={handleChangePassword}
            className="mt-5 grid gap-3 border-t border-bordure pt-4"
          >
            <p className="text-corps-fort font-bold text-primaire">
              {t('workspace.profile.passwordSectionTitle')}
            </p>
            <div className="flex items-center justify-between rounded-xl bg-glace-50 px-3.5 py-2 text-xs">
              <span className="text-encre-douce">{t('workspace.profile.loginIdLabel')}</span>
              <span className="font-mono font-extrabold text-primaire">{portalAccount.loginId}</span>
            </div>
            {portalAccount.mustChangePassword && (
              <Message ton="attente" titre={t('workspace.profile.defaultPasswordAlert')} />
            )}
            {passwordError && (
              <Message ton="erreur" titre={tCommon('feedback.errorTitle')}>
                {passwordError}
              </Message>
            )}
            {passwordSaved && (
              <Message ton="succes" titre={tCommon('feedback.successTitle')}>
                {t('workspace.profile.passwordUpdatedNotice')}
              </Message>
            )}
            <Field
              type="password"
              libelle={t('workspace.profile.currentPasswordLabel')}
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
            <Field
              type="password"
              libelle={t('workspace.profile.newPasswordLabel')}
              required
              minLength={6}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <Button type="submit" taille="compact" variante="secondaire" className="w-full">
              {t('workspace.profile.changePasswordBtn')}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
