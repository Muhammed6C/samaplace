import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  BadgePercent, Clock3, CreditCard, Languages, LayoutDashboard, LogOut, Menu, PanelLeftClose, Settings,
  PanelLeftOpen, Repeat, Search, UsersRound, X, Package, SlidersHorizontal, ShieldCheck, KeyRound, Hourglass, UserCog,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { getEffectivePlatformPermissions } from '@core/domain-engines/platform-rbac';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { LanguageSwitch } from '@shared/design-system';
import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';
import { SandboxBanner } from '@shared/feedback/SandboxBanner';
import { NetworkStatusPill } from '@shared/feedback/NetworkStatusPill';
import type { PlatformPermissionCode, SupportedLocale, Tenant } from '@core/contracts/domain-types';
import { PublicVitrineShell } from '@modules/public-listings/ui/public/PublicVitrineShell';

type AdminNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  permission: PlatformPermissionCode;
  end?: boolean;
};

const ADMIN_NAV_GROUPS: { label: string; items: AdminNavItem[] }[] = [
  {
    label: 'Pilotage',
    items: [{ label: 'Vue d’ensemble', to: '/saas', icon: LayoutDashboard, permission: 'dashboard:read', end: true }],
  },
  {
    label: 'Gestion de la plateforme',
    items: [
      { label: 'Clients', to: '/saas/tenants', icon: UsersRound, permission: 'clients:read' },
      { label: 'Abonnements', to: '/saas/subscriptions', icon: Repeat, permission: 'subscriptions:read' },
      { label: 'Offres et abonnements', to: '/saas/plans', icon: Package, permission: 'subscriptions:manage' },
      { label: 'Promotions et codes', to: '/saas/promotions', icon: BadgePercent, permission: 'promotions:manage' },
      { label: 'Paiements', to: '/saas/payments', icon: CreditCard, permission: 'payments:read' },
      { label: 'Règles de paiement', to: '/saas/settings/payments', icon: SlidersHorizontal, permission: 'payments:manage' },
      { label: 'Comptes administrateurs', to: '/saas/accounts', icon: UserCog, permission: 'accounts:manage' },
      { label: 'Rôles', to: '/saas/roles', icon: ShieldCheck, permission: 'roles:manage' },
      { label: 'Permissions', to: '/saas/permissions', icon: KeyRound, permission: 'roles:read' },
      { label: 'Paramètres plateforme', to: '/saas/settings', icon: Settings, permission: 'settings:manage' },
      { label: 'Journal d’activité', to: '/saas/audit-logs', icon: Clock3, permission: 'audit:read' },
      { label: 'Essai gratuit', to: '/saas/settings/trial', icon: Hourglass, permission: 'settings:manage' },
    ],
  },
];

function AdminConsoleLayout({
  children,
  locale,
  onToggleLang,
  onLogout,
  onEndSupport,
  supportTargetTenantId,
  adminUserId,
  adminName,
}: {
  children: ReactNode;
  locale: SupportedLocale;
  onToggleLang: () => void;
  onLogout: () => void;
  onEndSupport?: () => void;
  supportTargetTenantId?: string | null;
  adminUserId: string;
  adminName: string;
}) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [permissions, setPermissions] = useState<Set<PlatformPermissionCode> | null>(null);
  const [quickQuery, setQuickQuery] = useState('');
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [sidebarTooltip, setSidebarTooltip] = useState<{ label: string; left: number; top: number } | null>(null);
  const toggleLabel = collapsed ? 'Développer le menu' : 'Rétracter le menu';

  function showSidebarTooltip(label: string, target: HTMLElement) {
    if (!collapsed) return;
    const rect = target.getBoundingClientRect();
    setSidebarTooltip({ label, left: rect.right + 10, top: rect.top + rect.height / 2 });
  }

  useEffect(() => {
    let active = true;
    void getEffectivePlatformPermissions(adminUserId)
      .then((perms) => {
        if (!active) return;
        setPermissions(perms);
        if (perms.has('clients:read')) {
          void localTenantAdapter.listTenants().then((all) => {
            if (active) setTenants(all);
          });
        }
      })
      .catch(() => { if (active) setPermissions(new Set()); });
    return () => { active = false; };
  }, [adminUserId]);

  const visibleGroups = useMemo(() => {
    if (!permissions) return [];
    return ADMIN_NAV_GROUPS
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => permissions.has(item.permission)),
      }))
      .filter((group) => group.items.length > 0);
  }, [permissions]);

  const quickResults = useMemo(() => {
    const term = quickQuery.trim().toLocaleLowerCase('fr');
    if (!term) return { routes: [] as AdminNavItem[], clients: [] as Tenant[] };
    const routes = visibleGroups
      .flatMap((g) => g.items)
      .filter((item) => item.label.toLocaleLowerCase('fr').includes(term))
      .slice(0, 5);
    const clients = permissions?.has('clients:read')
      ? tenants.filter((t) => `${t.name} ${t.slug} ${t.region ?? ''}`.toLocaleLowerCase('fr').includes(term)).slice(0, 5)
      : [];
    return { routes, clients };
  }, [permissions, quickQuery, tenants, visibleGroups]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-fond">
      <div className="shrink-0"><SandboxBanner /></div>
      <div className="flex min-h-0 flex-1">
        <aside className={`hidden h-full shrink-0 flex-col border-r border-bordure bg-carte transition-[width] duration-200 md:flex ${collapsed ? 'w-[5.5rem]' : 'w-64'}`}>
          <div className={`relative flex min-h-[76px] items-center border-b border-bordure ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
            <Link to="/" className="flex min-w-0 items-center gap-2.5 text-primaire no-underline" aria-label="SamaPlace - accueil">
              <img src="/samaplace-symbol.png" alt="" width="42" height="42" className="h-10 w-10 object-contain" />
              {!collapsed && <span className="truncate text-base font-bold tracking-tight">SamaPlace</span>}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={toggleLabel}
              aria-expanded={!collapsed}
              aria-controls="admin-sidebar-navigation"
              title={toggleLabel}
              className={`grid size-9 shrink-0 place-items-center rounded-xl text-encre-douce transition hover:bg-fond hover:text-encre focus-visible:outline-2 focus-visible:outline-primaire ${collapsed ? 'absolute right-[-12px] top-1/2 -translate-y-1/2 rounded-full border border-bordure bg-carte shadow-sm' : ''}`}
            >
              {collapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
            </button>
          </div>

          <nav id="admin-sidebar-navigation" aria-label="Navigation d’administration" tabIndex={0} className="scrollbar-invisible min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-2 py-5">
            {visibleGroups.map((group) => (
              <section key={group.label} aria-label={group.label}>
                {!collapsed && <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-encre-douce">{group.label}</h2>}
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          aria-label={item.label}
                          onMouseEnter={(event) => showSidebarTooltip(item.label, event.currentTarget)}
                          onMouseLeave={() => setSidebarTooltip(null)}
                          onFocus={(event) => showSidebarTooltip(item.label, event.currentTarget)}
                          onBlur={() => setSidebarTooltip(null)}
                          className={({ isActive }) => `group relative flex min-h-11 items-center rounded-xl text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${isActive ? 'bg-accent-doux text-primaire' : 'text-encre-douce hover:bg-fond hover:text-encre'}`}
                        >
                          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>
          {collapsed && sidebarTooltip && (
            <span role="tooltip" className="pointer-events-none fixed z-[100] -translate-y-1/2 whitespace-nowrap rounded-md bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white shadow-lg" style={{ left: sidebarTooltip.left, top: sidebarTooltip.top }}>
              {sidebarTooltip.label}
            </span>
          )}

          <div className={`border-t border-bordure p-3 ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}`}>
            <div className={`flex min-w-0 items-center rounded-xl bg-fond p-2 ${collapsed ? 'justify-center' : 'gap-2.5'}`} title={collapsed ? adminName : undefined}>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primaire text-xs font-bold text-sur-primaire">{adminName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>
              {!collapsed && <span className="min-w-0 truncate text-xs font-semibold text-encre">{adminName}</span>}
            </div>
            <div className={`flex ${collapsed ? 'flex-col' : 'items-center'} gap-1`}>
              <button type="button" onClick={onLogout} aria-label="Se déconnecter" title={collapsed ? 'Déconnexion' : undefined} className={`flex min-h-10 items-center rounded-xl text-xs font-semibold text-alerte transition hover:bg-alerte-doux ${collapsed ? 'w-10 justify-center' : 'flex-1 justify-center gap-2 px-2'}`}>
                <LogOut size={17} aria-hidden="true" />{!collapsed && 'Déconnexion'}
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="z-30 shrink-0 border-b border-bordure bg-carte/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex min-h-10 items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Link to="/" className="flex shrink-0 items-center gap-2 text-sm font-bold text-primaire no-underline md:hidden" aria-label="SamaPlace - accueil"><img src="/samaplace-symbol.png" alt="" width="36" height="36" className="h-9 w-9 object-contain" /><span>SamaPlace</span></Link>
                <span className="hidden truncate text-sm font-semibold text-encre md:inline">Administration de la plateforme</span>
                <NetworkStatusPill />
                {supportTargetTenantId && onEndSupport && (
                  <button
                    type="button"
                    onClick={onEndSupport}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-attente-doux px-2.5 text-xs font-semibold text-attente transition hover:opacity-90"
                  >
                    Mode support (lecture seule) · Quitter
                  </button>
                )}
              </div>
              <div className="relative hidden flex-1 max-w-sm lg:block">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-encre-douce" aria-hidden="true" />
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Accès rapide : section ou client…"
                  aria-label="Recherche globale dans l’administration"
                  className="h-9 w-full rounded-xl border border-bordure bg-fond pl-9 pr-3 text-xs text-encre placeholder:text-encre-douce focus:border-primaire focus:bg-carte focus:outline-none"
                />
                {quickQuery.trim() && (quickResults.routes.length > 0 || quickResults.clients.length > 0) && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-xl border border-bordure bg-carte p-2 shadow-lg">
                    {quickResults.routes.map((route) => (
                      <button
                        key={route.to}
                        type="button"
                        onClick={() => { setQuickQuery(''); navigate(route.to); }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-encre hover:bg-fond"
                      >
                        <span>{route.label}</span>
                        <span className="text-[10px] text-encre-douce">Vue</span>
                      </button>
                    ))}
                    {quickResults.clients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => { setQuickQuery(''); navigate(`/saas/tenants/${client.id}`); }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-encre hover:bg-fond"
                      >
                        <span className="truncate">{client.name}</span>
                        <span className="text-[10px] text-primaire">Client</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden max-w-52 truncate text-xs font-medium text-encre-douce md:inline">{adminName}</span>
                <button type="button" onClick={onToggleLang} aria-label={locale === 'fr' ? 'Changer la langue en wolof' : 'Changer la langue en français'} title={locale === 'fr' ? 'Wolof' : 'Français'} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-bordure px-2.5 text-xs font-semibold text-encre-douce transition hover:bg-fond hover:text-encre"><Languages size={16} aria-hidden="true" /><span className="hidden lg:inline">{locale === 'fr' ? 'Wolof' : 'Français'}</span></button>
                <button type="button" onClick={onLogout} aria-label="Se déconnecter" title="Se déconnecter" className="hidden size-9 place-items-center rounded-lg text-alerte transition hover:bg-alerte-doux md:grid"><LogOut size={17} aria-hidden="true" /></button>
              </div>
              <button type="button" onClick={() => setMobileNavOpen((value) => !value)} aria-expanded={mobileNavOpen} aria-controls="admin-mobile-navigation" className="grid size-10 place-items-center rounded-xl border border-bordure text-encre md:hidden" aria-label={mobileNavOpen ? 'Fermer la navigation' : 'Ouvrir la navigation'}>
                {mobileNavOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
              </button>
            </div>
            {mobileNavOpen && <div id="admin-mobile-navigation" className="mt-3 border-t border-bordure pt-3 md:hidden">
              <nav aria-label="Navigation d’administration" className="flex gap-2 overflow-x-auto">{visibleGroups.flatMap((group) => group.items).map((item) => {
                const Icon = item.icon;
                return <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileNavOpen(false)} className={({ isActive }) => `inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-semibold no-underline ${isActive ? 'bg-accent-doux text-primaire' : 'text-encre-douce hover:bg-fond'}`}><Icon size={16} aria-hidden="true" />{item.label}</NavLink>;
              })}</nav>
              <div className="mt-3 flex items-center justify-end border-t border-bordure pt-2">
                <button type="button" onClick={onLogout} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-semibold text-alerte hover:bg-alerte-doux"><LogOut size={16} aria-hidden="true" />Déconnexion</button>
              </div>
            </div>}
          </header>
          <main className="mx-auto min-h-0 w-full max-w-[1600px] min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-6 xl:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation('common');
  const { pathname } = useLocation();
  const isPublicListingPage = pathname === '/' || pathname === '/annonces' || pathname.startsWith('/annonces/');
  const locale: SupportedLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const isProprietaireRoute = pathname.startsWith('/proprietaire');
  const navigate = useNavigate();
  const { session, logout, endSupport } = useAuthStore();

  function setAppLocale(next: SupportedLocale) {
    switchAppLocale(next);
  }

  const readOnly = isReadOnlySession(session);

  // Le portail occupant et la page de connexion sont plein écran : pas de bandeau bac à sable ni liens dev.
  if (pathname === '/portal' || pathname.startsWith('/portal/') || pathname === '/login') {
    return <>{children}</>;
  }

  if (isProprietaireRoute) {
    return <div className="min-h-screen flex flex-col bg-fond">{children}</div>;
  }

  if (session?.user.role === 'SAMAPLACE_ADMIN') {
    const supportTargetId = session.supportGrant?.targetTenantId ?? null;
    return (
      <AdminConsoleLayout
        locale={locale}
        onToggleLang={() => setAppLocale(locale === 'fr' ? 'wo' : 'fr')}
        onLogout={() => void logout()}
        supportTargetTenantId={supportTargetId}
        onEndSupport={() => {
          void endSupport().then(() => {
            navigate(supportTargetId ? `/saas/tenants/${supportTargetId}` : '/saas');
          });
        }}
        adminUserId={session.user.id}
        adminName={session.user.fullName}
      >{children}</AdminConsoleLayout>
    );
  }

  if (isPublicListingPage) {
    return (
      <PublicVitrineShell
        locale={locale}
        onSetLocale={setAppLocale}
        isAuthenticated={Boolean(session)}
        onLogout={() => void logout()}
      >
        {children}
      </PublicVitrineShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-fond">
      <SandboxBanner />
      <header className="border-b border-bordure bg-carte px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primaire no-underline">
              <img src="/samaplace-symbol.png" alt="" width="40" height="40" className="h-10 w-10 object-contain" />
              <span>SamaPlace</span>
            </Link>
            <NetworkStatusPill />
            {session && readOnly && (
              <span className="rounded bg-ardoise-200 px-2 py-0.5 text-xs font-medium text-encre">
                {t('nav.readOnlyBadge')}
              </span>
            )}
          </div>

          <nav aria-label={t('nav.mainLabel')} className="flex flex-wrap items-center gap-3 text-sm">
            <Link to="/annonces" className="text-encre-douce hover:text-primaire no-underline">
              Annonces
            </Link>
            <Link to="/design-system" className="text-encre-douce hover:text-primaire no-underline">
              {t('nav.designSystem')}
            </Link>
            {!session && (
              <>
                <Link to="/login" className="text-encre-douce hover:text-primaire no-underline">
                  Se connecter
                </Link>
                <Link to="/register" className="text-encre-douce hover:text-primaire no-underline">
                  Créer mon espace
                </Link>
              </>
            )}
            {(session?.user.role === 'INSTITUTION_ADMIN' || session?.user.role === 'DECIDER') && (
              <>
                {session.user.role === 'INSTITUTION_ADMIN' && (
                  <Link to="/proprietaire" className="font-semibold text-primaire hover:underline no-underline">
                    {t('nav.ownerSpace')}
                  </Link>
                )}
                <Link to="/app/marche-sandaga/dashboard" className="text-encre-douce hover:text-primaire no-underline">
                  {t('nav.dashboard')}
                </Link>
                <Link to="/app/marche-sandaga/setup" className="text-encre-douce hover:text-primaire no-underline">
                  {t('nav.setup')}
                </Link>
                <Link to="/app/marche-sandaga/properties" className="text-encre-douce hover:text-primaire no-underline">
                  {t('nav.properties')}
                </Link>
                <Link to={`/app/${session.activeTenantId ?? 'marche-sandaga'}/listings`} className="text-encre-douce hover:text-primaire no-underline">
                  Annonces
                </Link>
                <Link to="/app/marche-sandaga/occupants" className="text-encre-douce hover:text-primaire no-underline">
                  {t('nav.occupants')}
                </Link>
                <Link to="/app/marche-sandaga/arrears" className="text-encre-douce hover:text-primaire no-underline">
                  {t('nav.arrears')}
                </Link>
              </>
            )}
            {session?.user.role === 'FIELD_AGENT' && (
              <Link to="/field/tour" className="text-encre-douce hover:text-primaire no-underline">
                {t('nav.fieldTour')}
              </Link>
            )}
            {session?.user.role === 'OCCUPANT' && (
              <Link to="/portal/accueil" className="text-encre-douce hover:text-primaire no-underline">
                Portail occupant
              </Link>
            )}
            <a href="/public-lite.html?token=sms-san-a101" className="text-xs text-primaire underline">
              {t('nav.smsLink')}
            </a>
            <LanguageSwitch
              value={locale}
              onChange={setAppLocale}
              groupLabel={t('lang.groupLabel')}
              frLabel={t('lang.fr')}
              woLabel={t('lang.wo')}
            />
            {session && (
              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-cible rounded-petit px-2 text-xs font-semibold text-alerte hover:bg-alerte-doux"
              >
                {t('nav.logout')} ({session.user.role})
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
    </div>
  );
}
