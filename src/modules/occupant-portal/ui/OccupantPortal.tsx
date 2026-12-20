import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  BellRing, CircleAlert, CreditCard, LayoutDashboard, LogOut, PanelLeftClose,
  PanelLeftOpen, ReceiptText,
} from 'lucide-react';
import { Button, Sheet, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { HomeScreen } from './HomeScreen';
import { JoinSpaceScreen } from './JoinSpaceScreen';
import { PaymentFlow } from './PaymentFlow';
import { LanguagePill, PortalBottomNav } from './PortalBits';
import { ReceiptView } from './ReceiptView';
import { ReceiptsScreen } from './ReceiptsScreen';
import { RemindersScreen } from './RemindersScreen';
import { ReportScreen } from './ReportScreen';
import './occupant-portal.css';

interface OccupantPortalProps {
  controller: OccupantPortalController;
  tenantName: string;
  onLogout: () => void | Promise<void>;
}

const NAV_TARGETS: Record<string, string> = {
  accueil: '/portal/accueil',
  payer: '/portal/payer',
  recus: '/portal/recus',
  rappels: '/portal/rappels',
  signaler: '/portal/signaler',
};

const SIDEBAR_ITEMS: Array<{
  id: 'accueil' | 'payer' | 'recus' | 'rappels' | 'signaler';
  icon: typeof LayoutDashboard;
  labelKey: string;
}> = [
  { id: 'accueil', icon: LayoutDashboard, labelKey: 'nav.home' },
  { id: 'payer', icon: CreditCard, labelKey: 'nav.pay' },
  { id: 'recus', icon: ReceiptText, labelKey: 'nav.receipts' },
  { id: 'rappels', icon: BellRing, labelKey: 'nav.reminders' },
  { id: 'signaler', icon: CircleAlert, labelKey: 'nav.report' },
];

export function OccupantPortal({ controller, tenantName, onLogout }: OccupantPortalProps) {
  const { t } = useTranslation('occupant-portal');
  const location = useLocation();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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

  if (mustJoin && !onJoinRoute) {
    return <Navigate to="/portal/rejoindre" replace />;
  }

  const hiddenNav =
    pathname.startsWith('/portal/payer') ||
    pathname.startsWith('/portal/rejoindre') ||
    /^\/portal\/recus\/[^/]+/.test(pathname);

  let activeTab = 'accueil';
  if (pathname.startsWith('/portal/payer')) activeTab = 'payer';
  else if (pathname.startsWith('/portal/recus')) activeTab = 'recus';
  else if (pathname.startsWith('/portal/rappels')) activeTab = 'rappels';
  else if (pathname.startsWith('/portal/signaler')) activeTab = 'signaler';

  const showDesktopSidebar = spaceViews.length > 0 && !onJoinRoute;

  function handleNav(id: string) {
    const target = NAV_TARGETS[id];
    if (target) navigate(target);
  }

  function chooseSpace(leaseId: string) {
    selectSpace(leaseId);
    setSheetOpen(false);
    navigate('/portal/accueil');
  }

  return (
    <div className="op-root">
      <div
        className={`op-frame ${hiddenNav ? 'op-frame--no-nav' : ''} ${
          showDesktopSidebar ? 'op-frame--with-sidebar' : 'op-frame--standalone'
        } ${sidebarCollapsed ? 'op-frame--sidebar-collapsed' : ''}`}
      >
        {showDesktopSidebar && (
          <aside className={`op-sidebar ${sidebarCollapsed ? 'op-sidebar--collapsed' : ''}`} aria-label={t('nav.home')}>
            <div className="op-sidebar-top">
              <button
                type="button"
                className="op-sidebar-brand"
                onClick={() => setSheetOpen(true)}
                aria-haspopup="dialog"
                aria-label={t('portal.openSpace')}
                title={sidebarCollapsed ? t('portal.openSpace') : undefined}
              >
                <img src="/apple-touch-icon.png" alt="" width="34" height="34" className="shrink-0 rounded-xl" />
                <div className="op-sidebar-brand-copy min-w-0">
                  <p className="text-sm font-bold tracking-tight text-primaire leading-tight">SamaPlace</p>
                  <p className="text-mention text-encre-douce truncate">
                    {selectedView?.space.code ?? t('common.spaceFallback')} · {tenantName || t('common.spaceFallback')}
                  </p>
                </div>
              </button>
              <button
                type="button"
                className="op-sidebar-toggle"
                onClick={() => setSidebarCollapsed((value) => !value)}
                aria-label={sidebarCollapsed ? t('portal.expandNav') : t('portal.collapseNav')}
                aria-expanded={!sidebarCollapsed}
                aria-controls="occupant-sidebar-navigation"
                title={sidebarCollapsed ? t('portal.expandNav') : t('portal.collapseNav')}
              >
                {sidebarCollapsed ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
              </button>
            </div>

            <nav id="occupant-sidebar-navigation" className="op-sidebar-nav" aria-label="Navigation principale">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const NavIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`op-sidebar-link ${isActive ? 'op-sidebar-link--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNav(item.id)}
                    title={sidebarCollapsed ? t(item.labelKey) : undefined}
                  >
                    <NavIcon size={19} strokeWidth={1.9} aria-hidden="true" />
                    <span className="op-sidebar-link-label flex-1 text-left">{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>

            <div className="op-sidebar-footer">
              <div className="op-sidebar-user">
                <span className="op-sidebar-avatar" aria-hidden="true">
                  {occupant?.fullName?.slice(0, 1).toUpperCase() ?? 'O'}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-corps-fort text-encre">{occupant?.fullName}</span>
                  <span className="block truncate text-mention text-encre-douce">
                    {selectedView?.space.code ?? t('common.spaceFallback')}
                  </span>
                </span>
              </div>
              <LanguagePill />
              <button
                type="button"
                className="op-sidebar-logout"
                onClick={() => void onLogout()}
                aria-label={t('home.logout')}
                title={sidebarCollapsed ? t('home.logout') : undefined}
              >
                <LogOut size={17} aria-hidden="true" />
                <span className="op-sidebar-logout-label">{t('home.logout')}</span>
              </button>
            </div>
          </aside>
        )}

        <div className="op-main-column">
          {showDesktopSidebar && (
            <header className="op-desktop-header">
              <p className="min-w-0 truncate text-sm font-semibold text-encre">{t('portal.title')}</p>
              <div className="op-desktop-header-actions">
                <button
                  type="button"
                  className="op-desktop-space"
                  onClick={() => setSheetOpen(true)}
                  aria-haspopup="dialog"
                >
                  <span className="text-[11px] text-encre-douce">{selectedView?.space.code}</span>
                  <span className="truncate text-sm font-semibold text-primaire">{tenantName || t('common.spaceFallback')}</span>
                </button>
                <LanguagePill />
              </div>
            </header>
          )}
          <div className="op-content">
          <Routes>
            <Route index element={<Navigate to="/portal/accueil" replace />} />
            <Route
              path="accueil"
              element={
                <HomeScreen
                  controller={controller}
                  tenantName={tenantName}
                  onOpenSpaceSheet={() => setSheetOpen(true)}
                  onLogout={onLogout}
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

          {!hiddenNav && (
            <div className="op-nav-wrap">
              <PortalBottomNav active={activeTab} onChange={handleNav} />
            </div>
          )}
        </div>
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
                            <span className="text-sm font-bold" aria-hidden="true">✓</span>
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
