import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  BadgePercent, Clock3, Languages, LayoutDashboard, LogOut, Menu, PanelLeftClose,
  PanelLeftOpen, UsersRound, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getActiveLocale, switchAppLocale } from '@core/i18n';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { BottomNav, LanguageSwitch } from '@shared/design-system';
import { SandboxBanner } from '@shared/feedback/SandboxBanner';
import { NetworkStatusPill } from '@shared/feedback/NetworkStatusPill';
import type { SupportedLocale } from '@core/contracts/domain-types';

type AdminNavItem = { label: string; to: string; icon: LucideIcon; end?: boolean };

const ADMIN_NAV_GROUPS: { label: string; items: AdminNavItem[] }[] = [
  { label: 'Pilotage', items: [{ label: 'Vue d’ensemble', to: '/saas', icon: LayoutDashboard, end: true }] },
  { label: 'Gestion de la plateforme', items: [
    { label: 'Clients', to: '/saas/tenants', icon: UsersRound },
    { label: 'Offres et abonnements', to: '/saas/plans', icon: BadgePercent },
    { label: 'Essai gratuit', to: '/saas/settings/trial', icon: Clock3 },
  ] },
];

function AdminConsoleLayout({
  children,
  locale,
  onToggleLang,
  onLogout,
  adminName,
}: {
  children: ReactNode;
  locale: SupportedLocale;
  onToggleLang: () => void;
  onLogout: () => void;
  adminName: string;
}) {
  const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const toggleLabel = collapsed ? 'Développer le menu' : 'Rétracter le menu';

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-fond">
      <div className="shrink-0"><SandboxBanner /></div>
      <div className="flex min-h-0 flex-1">
        <aside className={`hidden h-full shrink-0 flex-col border-r border-bordure bg-carte transition-[width] duration-200 md:flex ${collapsed ? 'w-[5.5rem]' : 'w-64'}`}>
          <div className={`relative flex min-h-[76px] items-center border-b border-bordure ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
            <Link to="/saas" className="flex min-w-0 items-center gap-2.5 text-primaire no-underline" aria-label="SamaPlace administration">
              <img src="/apple-touch-icon.png" alt="" width="34" height="34" className="shrink-0 rounded-xl" />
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

          <nav id="admin-sidebar-navigation" aria-label="Navigation d’administration" className="flex-1 space-y-6 px-2 py-5">
            {ADMIN_NAV_GROUPS.map((group) => (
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
                          title={collapsed ? item.label : undefined}
                          className={({ isActive }) => `group relative flex min-h-11 items-center rounded-xl text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${isActive ? 'bg-accent-doux text-primaire' : 'text-encre-douce hover:bg-fond hover:text-encre'}`}
                        >
                          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                          {collapsed && <span aria-hidden="true" className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-encre px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{item.label}</span>}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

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
                <Link to="/saas" className="flex shrink-0 items-center gap-2 text-sm font-bold text-primaire no-underline md:hidden"><img src="/apple-touch-icon.png" alt="" width="28" height="28" />SamaPlace</Link>
                <span className="hidden truncate text-sm font-semibold text-encre md:inline">Administration de la plateforme</span>
                <NetworkStatusPill />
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
              <nav aria-label="Navigation d’administration" className="flex gap-2 overflow-x-auto">{ADMIN_NAV_GROUPS.flatMap((group) => group.items).map((item) => {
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
  const { session, logout } = useAuthStore();
  const locale: SupportedLocale = i18n.language?.startsWith('wo') ? 'wo' : getActiveLocale();
  const isProprietaireRoute = pathname.startsWith('/proprietaire');

  function handleLocaleChange(next: SupportedLocale) {
    switchAppLocale(next);
  }

  const readOnly = isReadOnlySession(session);

  if (isProprietaireRoute) {
    return <div className="min-h-screen flex flex-col bg-fond">{children}</div>;
  }

  if (session?.user.role === 'SAMAPLACE_ADMIN') {
    return (
      <AdminConsoleLayout
        locale={locale}
        onToggleLang={() => handleLocaleChange(locale === 'fr' ? 'wo' : 'fr')}
        onLogout={() => void logout()}
        adminName={session.user.fullName}
      >{children}</AdminConsoleLayout>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-fond">
      <SandboxBanner />
      <header className="border-b border-bordure bg-carte px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/" className="text-lg font-bold text-primaire no-underline">
              <img src="/apple-touch-icon.png" alt="" width="32" height="32" className="mr-2 inline-block align-middle" />
              <span className="align-middle">SamaPlace</span>
            </Link>
            <NetworkStatusPill />
            {session && readOnly && (
              <span className="rounded bg-ardoise-200 px-2 py-0.5 text-xs font-medium text-encre">
                {t('nav.readOnlyBadge')}
              </span>
            )}
          </div>

          <nav aria-label={t('nav.mainLabel')} className="flex flex-wrap items-center gap-3 text-sm">
            <Link to="/design-system" className="text-encre-douce hover:text-primaire no-underline">
              {t('nav.designSystem')}
            </Link>
            {!session && (
              <Link to="/register" className="text-encre-douce hover:text-primaire no-underline">
                {t('nav.createSpace')}
              </Link>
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
              <>
                <Link to="/portal/balance" className="text-encre-douce hover:text-primaire no-underline">
                  {locale === 'wo' ? leasesWo.navMyRent : leasesFr.navMyRent}
                </Link>
                <Link to="/portal/pay" className="text-encre-douce hover:text-primaire no-underline">
                  {locale === 'wo' ? leasesWo.navPay : leasesFr.navPay}
                </Link>
                <Link to="/portal/spaces" className="text-encre-douce hover:text-primaire no-underline">
                  {locale === 'wo' ? leasesWo.navSpaces : leasesFr.navSpaces}
                </Link>
                <Link to="/portal/incidents" className="text-encre-douce hover:text-primaire no-underline">
                  {locale === 'wo' ? leasesWo.navIncidents : leasesFr.navIncidents}
                </Link>
              </>
            )}
            <a href="/public-lite.html?token=sms-san-a101" className="text-xs text-primaire underline">
              {t('nav.smsLink')}
            </a>
            <LanguageSwitch
              value={locale}
              onChange={handleLocaleChange}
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

      <main
        className={`mx-auto w-full max-w-6xl flex-1 p-4 ${
          session?.user.role === 'OCCUPANT' ? 'pb-nav md:pb-4' : ''
        }`}
      >
        {children}
      </main>

      {session?.user.role === 'OCCUPANT' && (
        <OccupantMobileBottomNav locale={locale} />
      )}
    </div>
  );
}

function OccupantMobileBottomNav({ locale }: { locale: SupportedLocale }) {
  const navigate = useNavigate();
  const location = useLocation();
  const lt = locale === 'wo' ? leasesWo : leasesFr;

  const path = location.pathname;
  const actif = path.startsWith('/portal/pay')
    ? 'pay'
    : path.startsWith('/portal/spaces')
      ? 'spaces'
      : path.startsWith('/portal/incidents')
        ? 'incidents'
        : 'balance';

  const routeById: Record<string, string> = {
    balance: '/portal/balance',
    pay: '/portal/pay',
    spaces: '/portal/spaces',
    incidents: '/portal/incidents',
  };

  return (
    <div className="md:hidden">
      <BottomNav
        actif={actif}
        items={[
          { id: 'balance', libelle: lt.navRent, icone: 'accueil', href: '/portal/balance' },
          { id: 'pay', libelle: lt.navPay, icone: 'payer', href: '/portal/pay' },
          { id: 'spaces', libelle: lt.navSpaces, icone: 'marche', href: '/portal/spaces' },
          { id: 'incidents', libelle: lt.navIncidents, icone: 'signaler', href: '/portal/incidents' },
        ]}
        onChange={(id: string) => {
          const target = routeById[id];
          if (target) navigate(target);
        }}
      />
    </div>
  );
}
