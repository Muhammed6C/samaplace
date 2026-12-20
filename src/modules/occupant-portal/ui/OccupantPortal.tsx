import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  BellRing,
  Building2,
  CircleAlert,
  CreditCard,
  Languages,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
} from 'lucide-react';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { switchAppLocale } from '@core/i18n';
import { Button, Icon, Sheet, formatMontant, initiales } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { HomeScreen } from './HomeScreen';
import { JoinSpaceScreen } from './JoinSpaceScreen';
import { LiquidGlassNav, type NavTabId } from './LiquidGlassNav';
import { PaymentFlow } from './PaymentFlow';
import { ReceiptView } from './ReceiptView';
import { ReceiptsScreen } from './ReceiptsScreen';
import { RemindersScreen } from './RemindersScreen';
import { ReportScreen } from './ReportScreen';
import {
  EASE_LIQUID,
  EASE_OUT,
  T_REDUCED,
  T_STEP,
  prefersReducedMotion,
  useLiquidPress,
} from './liquid-motion';
import './occupant-portal.css';
import './home-screen.css';

interface OccupantPortalProps {
  controller: OccupantPortalController;
  tenantName: string;
  onLogout: () => void | Promise<void>;
}

type SidebarItemId = NavTabId | 'rappels';

const NAV_TARGETS: Record<SidebarItemId, string> = {
  accueil: '/portal/accueil',
  payer: '/portal/payer',
  recus: '/portal/recus',
  rappels: '/portal/rappels',
  signaler: '/portal/signaler',
};

const OCCUPANT_NAV_GROUPS: Array<{
  labelKey: string;
  items: Array<{ id: SidebarItemId; labelKey: string; icon: LucideIcon }>;
}> = [
  {
    labelKey: 'portal.navLocal',
    items: [{ id: 'accueil', labelKey: 'nav.home', icon: LayoutDashboard }],
  },
  {
    labelKey: 'portal.navPayment',
    items: [
      { id: 'payer', labelKey: 'nav.pay', icon: CreditCard },
      { id: 'recus', labelKey: 'nav.receipts', icon: ReceiptText },
      { id: 'rappels', labelKey: 'nav.reminders', icon: BellRing },
    ],
  },
  {
    labelKey: 'portal.navInformation',
    items: [{ id: 'signaler', labelKey: 'nav.report', icon: CircleAlert }],
  },
];

export function OccupantPortal({ controller, tenantName, onLogout }: OccupantPortalProps) {
  const { t, i18n } = useTranslation('occupant-portal');
  const location = useLocation();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarTooltip, setSidebarTooltip] = useState<{
    label: string;
    left: number;
    top: number;
  } | null>(null);

  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null);
  useLiquidPress(rootEl);

  const { loading, loadError, occupant, spaceViews, selectedLeaseId, selectedView, selectSpace } =
    controller;
  const pathname = location.pathname;

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sheetOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSheetOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [sheetOpen]);

  const onJoinRoute = pathname === '/portal/rejoindre' || pathname.startsWith('/portal/rejoindre/');
  const mustJoin = !loading && !loadError && spaceViews.length === 0;

  const hiddenNav =
    pathname.startsWith('/portal/payer') ||
    pathname.startsWith('/portal/rejoindre') ||
    /^\/portal\/recus\/[^/]+/.test(pathname);

  /* Barre basse Liquid Glass : fondu + glissement de 16 px à l'entrée/sortie du parcours de paiement. */
  const navAnimRef = useRef<Animation | null>(null);
  const navPrevHiddenRef = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    const nav = rootEl?.querySelector<HTMLElement>('.op-lg-nav');
    if (!nav) return;
    const previous = navPrevHiddenRef.current;
    navPrevHiddenRef.current = hiddenNav;
    if (previous === null) {
      nav.style.visibility = hiddenNav ? 'hidden' : '';
      nav.style.pointerEvents = hiddenNav ? 'none' : '';
      return;
    }
    if (previous === hiddenNav) return;
    const reduced = prefersReducedMotion();
    navAnimRef.current?.cancel();
    navAnimRef.current = null;
    if (hiddenNav) {
      nav.style.visibility = '';
      nav.style.pointerEvents = 'none';
      if (reduced) {
        const anim = nav.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: T_REDUCED,
          easing: 'ease',
          fill: 'forwards',
        });
        navAnimRef.current = anim;
        anim.finished
          .then(() => {
            if (navAnimRef.current !== anim) return;
            navAnimRef.current = null;
            nav.style.visibility = 'hidden';
            anim.cancel();
          })
          .catch(() => {});
        return;
      }
      const anim = nav.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'translate3d(0, 16px, 0)' },
        ],
        { duration: 180, easing: EASE_OUT, fill: 'forwards' }
      );
      navAnimRef.current = anim;
      anim.finished
        .then(() => {
          if (navAnimRef.current !== anim) return;
          navAnimRef.current = null;
          nav.style.visibility = 'hidden';
          anim.cancel();
        })
        .catch(() => {});
      return;
    }
    nav.style.visibility = '';
    nav.style.pointerEvents = '';
    if (reduced) {
      const anim = nav.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: T_REDUCED,
        easing: 'ease',
      });
      navAnimRef.current = anim;
      anim.finished
        .then(() => {
          if (navAnimRef.current === anim) navAnimRef.current = null;
        })
        .catch(() => {});
      return;
    }
    const anim = nav.animate(
      [
        { opacity: 0, transform: 'translate3d(0, 16px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: T_STEP, easing: EASE_LIQUID }
    );
    navAnimRef.current = anim;
    anim.finished
      .then(() => {
        if (navAnimRef.current === anim) navAnimRef.current = null;
      })
      .catch(() => {});
  }, [hiddenNav, rootEl]);
  useEffect(
    () => () => {
      navAnimRef.current?.cancel();
      navAnimRef.current = null;
    },
    []
  );

  if (mustJoin && !onJoinRoute) {
    return <Navigate to="/portal/rejoindre" replace />;
  }

  let activeSidebarId: SidebarItemId = 'accueil';
  if (pathname.startsWith('/portal/payer')) activeSidebarId = 'payer';
  else if (pathname.startsWith('/portal/recus')) activeSidebarId = 'recus';
  else if (pathname.startsWith('/portal/rappels')) activeSidebarId = 'rappels';
  else if (pathname.startsWith('/portal/signaler')) activeSidebarId = 'signaler';

  const activeBottomTab: NavTabId =
    activeSidebarId === 'rappels' ? 'accueil' : activeSidebarId;

  const showDesktopSidebar = spaceViews.length > 0 && !onJoinRoute;
  const locale: SupportedLocale = i18n.language === 'wo' ? 'wo' : 'fr';
  const toggleLanguage = () => switchAppLocale(locale === 'fr' ? 'wo' : 'fr');
  const toggleLabel = collapsed ? t('portal.expandNav') : t('portal.collapseNav');

  function showSidebarTooltip(label: string, target: HTMLElement) {
    if (!collapsed) return;
    const rect = target.getBoundingClientRect();
    setSidebarTooltip({ label, left: rect.right + 10, top: rect.top + rect.height / 2 });
  }

  function handleNav(id: SidebarItemId) {
    navigate(NAV_TARGETS[id]);
  }

  function chooseSpace(leaseId: string) {
    selectSpace(leaseId);
    setSheetOpen(false);
    navigate('/portal/accueil');
  }

  const isHomeRoute =
    pathname === '/portal' || pathname === '/portal/' || pathname.startsWith('/portal/accueil');

  return (
    <div ref={setRootEl} className="op-home-scope">
      <div
        className={`op-shell ${hiddenNav ? 'op-shell--no-nav' : ''} ${
          showDesktopSidebar ? 'op-shell--with-sidebar' : ''
        }`}
      >
        {showDesktopSidebar && (
          <aside
            className={`hidden h-full shrink-0 flex-col border-r border-bordure bg-carte transition-[width] duration-200 lg:flex ${
              collapsed ? 'w-[5.5rem]' : 'w-64'
            }`}
            aria-label={t('nav.ariaLabel')}
          >
            <div
              className={`relative flex min-h-[76px] shrink-0 items-center border-b border-bordure ${
                collapsed ? 'justify-center px-2' : 'justify-between px-4'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('/portal/accueil')}
                className="flex min-w-0 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-primaire"
                aria-label="SamaPlace"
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
                aria-controls="occupant-sidebar-navigation"
                title={toggleLabel}
                className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border-0 bg-transparent text-encre-douce transition hover:bg-fond hover:text-encre focus-visible:outline-2 focus-visible:outline-primaire ${
                  collapsed
                    ? 'absolute right-[-12px] top-1/2 z-30 -translate-y-1/2 rounded-full border border-bordure bg-carte shadow-sm'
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

            <div className="shrink-0 px-2 pt-3">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                aria-haspopup="dialog"
                title={collapsed ? `${selectedView?.space.code ?? ''} · ${tenantName}` : undefined}
                className={`group relative flex min-h-11 w-full cursor-pointer items-center rounded-xl border border-bordure bg-fond/60 text-left transition-colors hover:bg-fond ${
                  collapsed ? 'justify-center px-0' : 'gap-2.5 px-3 py-2'
                }`}
              >
                <Building2 size={18} strokeWidth={1.9} className="shrink-0 text-primaire" aria-hidden="true" />
                {!collapsed && (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-primaire">
                      {selectedView?.space.code ?? t('common.spaceFallback')}
                    </span>
                    <span className="block truncate text-[11px] font-medium text-encre-douce">
                      {tenantName || t('common.spaceFallback')}
                    </span>
                  </span>
                )}
              </button>
            </div>

            <nav
              id="occupant-sidebar-navigation"
              aria-label={t('nav.ariaLabel')}
              tabIndex={0}
              className="scrollbar-invisible min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-2 py-5"
            >
              {OCCUPANT_NAV_GROUPS.map((group) => (
                <section key={group.labelKey} aria-label={t(group.labelKey)}>
                  {!collapsed && (
                    <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.14em] text-encre-douce">
                      {t(group.labelKey)}
                    </h2>
                  )}
                  <ul className="m-0 list-none space-y-1 p-0">
                    {group.items.map((item) => {
                      const NavIcon = item.icon;
                      const isActive = activeSidebarId === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleNav(item.id)}
                            onMouseEnter={(event) =>
                              showSidebarTooltip(t(item.labelKey), event.currentTarget)
                            }
                            onMouseLeave={() => setSidebarTooltip(null)}
                            onFocus={(event) =>
                              showSidebarTooltip(t(item.labelKey), event.currentTarget)
                            }
                            onBlur={() => setSidebarTooltip(null)}
                            aria-label={t(item.labelKey)}
                            aria-current={isActive ? 'page' : undefined}
                            title={collapsed ? t(item.labelKey) : undefined}
                            className={`group relative flex min-h-11 w-full cursor-pointer items-center rounded-xl border-0 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire ${
                              collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                            } ${
                              isActive
                                ? 'bg-accent-doux text-primaire'
                                : 'bg-transparent text-encre-douce hover:bg-fond hover:text-encre'
                            }`}
                          >
                            <NavIcon size={19} strokeWidth={1.9} aria-hidden="true" />
                            {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </nav>
            {collapsed && sidebarTooltip && (
              <span
                role="tooltip"
                className="pointer-events-none fixed z-[100] -translate-y-1/2 whitespace-nowrap rounded-lg bg-encre px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                style={{ left: sidebarTooltip.left, top: sidebarTooltip.top }}
              >
                {sidebarTooltip.label}
              </span>
            )}

            <div
              className={`shrink-0 border-t border-bordure p-3 ${
                collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'
              }`}
            >
              {occupant && (
                <div
                  className={`flex min-w-0 items-center rounded-xl bg-fond p-2 ${
                    collapsed ? 'justify-center' : 'gap-2.5'
                  }`}
                  title={collapsed ? occupant.fullName : undefined}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primaire text-xs font-bold text-sur-primaire">
                    {initiales(occupant.fullName)}
                  </span>
                  {!collapsed && (
                    <span className="min-w-0 truncate text-xs font-semibold text-encre">
                      {occupant.fullName}
                    </span>
                  )}
                </div>
              )}

              <div className={`flex ${collapsed ? 'flex-col' : 'items-center'} gap-1`}>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  aria-label={t('lang.label')}
                  title={locale === 'fr' ? 'Wolof' : 'Français'}
                  className={`flex min-h-10 cursor-pointer items-center rounded-xl border-0 bg-transparent text-xs font-semibold text-encre-douce transition hover:bg-fond hover:text-encre ${
                    collapsed ? 'w-10 justify-center' : 'justify-center gap-1.5 px-2.5'
                  }`}
                >
                  <Languages size={16} aria-hidden="true" />
                  {!collapsed && <span>{locale === 'fr' ? 'WO' : 'FR'}</span>}
                </button>
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  aria-label={t('home.logout')}
                  title={collapsed ? t('home.logout') : undefined}
                  className={`flex min-h-10 cursor-pointer items-center rounded-xl border-0 bg-transparent text-xs font-semibold text-alerte transition hover:bg-alerte-doux ${
                    collapsed ? 'w-10 justify-center' : 'flex-1 justify-center gap-2 px-2'
                  }`}
                >
                  <LogOut size={17} aria-hidden="true" />
                  {!collapsed && <span>{t('home.logout')}</span>}
                </button>
              </div>
            </div>
          </aside>
        )}

        <main className="op-shell-main">
          <div className={isHomeRoute ? undefined : 'op-frame mx-auto'}>
            <Routes>
              <Route index element={<Navigate to="/portal/accueil" replace />} />
              <Route
                path="accueil"
                element={
                  <HomeScreen
                    controller={controller}
                    tenantName={tenantName}
                    onOpenSpaceSheet={() => setSheetOpen(true)}
                  />
                }
              />
              <Route path="rappels" element={<RemindersScreen controller={controller} />} />
              <Route path="payer" element={<PaymentFlow controller={controller} />} />
              <Route path="recus" element={<ReceiptsScreen controller={controller} />} />
              <Route path="recus/:receiptNumber" element={<ReceiptView controller={controller} />} />
              <Route path="signaler" element={<ReportScreen controller={controller} />} />
              <Route path="rejoindre" element={<JoinSpaceScreen controller={controller} />} />
              <Route path="*" element={<Navigate to="/portal/accueil" replace />} />
            </Routes>
          </div>
        </main>

        <LiquidGlassNav active={activeBottomTab} onSelect={handleNav} />
      </div>

      {sheetOpen && (
        <div className="op-sheet-overlay" onClick={() => setSheetOpen(false)}>
          <div className="op-sheet-panel" onClick={(event) => event.stopPropagation()}>
            <Sheet titre={t('home.spaceSheetTitle')}>
              <ul className="op-space-list">
                {spaceViews.map((view) => {
                  const isSelected = view.lease.id === selectedLeaseId;
                  return (
                    <li key={view.lease.id}>
                      <button
                        type="button"
                        className={`op-space-option ${isSelected ? 'op-space-option--current' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => chooseSpace(view.lease.id)}
                      >
                        <span className="grid min-w-0 flex-1 gap-0.5 text-left">
                          <span className="text-corps-fort text-encre">
                            {view.space.code} · {tenantName || t('common.spaceFallback')}
                          </span>
                          <span className="text-aide text-encre-douce">
                            {view.space.category} · {formatMontant(view.space.monthlyRentFcfa)}
                          </span>
                        </span>
                        {isSelected && (
                          <span className="op-space-current">
                            <Icon nom="coche" className="size-5 shrink-0" />
                            <span>{t('home.spaceSheetCurrent')}</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="grid gap-2">
                <Button
                  variante="secondaire"
                  icone="plus"
                  onClick={() => {
                    setSheetOpen(false);
                    navigate('/portal/rejoindre');
                  }}
                >
                  {t('home.spaceSheetAdd')}
                </Button>
                <p className="text-aide text-encre-douce">{t('home.spaceSheetAddHelp')}</p>
              </div>

              <Button variante="discret" onClick={() => setSheetOpen(false)}>
                {t('home.spaceSheetClose')}
              </Button>
            </Sheet>
          </div>
        </div>
      )}
    </div>
  );
}
