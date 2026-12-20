import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import type { SupportedLocale } from '@core/contracts/domain-types';
import { switchAppLocale } from '@core/i18n';
import { Button, Icon, Sheet, formatMontant, formatTelephone, initiales } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { HomeScreen } from './HomeScreen';
import { JoinSpaceScreen } from './JoinSpaceScreen';
import { LiquidGlassNav, NavSvgIcon, type NavTabId } from './LiquidGlassNav';
import { PaymentFlow } from './PaymentFlow';
import { ReceiptView } from './ReceiptView';
import { ReceiptsScreen } from './ReceiptsScreen';
import { RemindersScreen } from './RemindersScreen';
import { ReportScreen } from './ReportScreen';
import './occupant-portal.css';
import './home-screen.css';

interface OccupantPortalProps {
  controller: OccupantPortalController;
  tenantName: string;
  onLogout: () => void | Promise<void>;
}

const NAV_TARGETS: Record<NavTabId, string> = {
  accueil: '/portal/accueil',
  payer: '/portal/payer',
  recus: '/portal/recus',
  signaler: '/portal/signaler',
};

const SIDEBAR_TABS: Array<{ id: NavTabId; labelKey: string }> = [
  { id: 'accueil', labelKey: 'nav.home' },
  { id: 'payer', labelKey: 'nav.pay' },
  { id: 'recus', labelKey: 'nav.receipts' },
  { id: 'signaler', labelKey: 'nav.report' },
];

function extractNineDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('221') && digits.length >= 12) return digits.slice(3, 12);
  return digits.slice(-9);
}

function SamaPlaceWordmark() {
  return (
    <svg
      className="op-sidebar-logo"
      viewBox="0 0 265 72"
      width="170"
      height="46"
      role="img"
      aria-label="SamaPlace"
    >
      <g transform="translate(4 4)">
        <path
          d="M11 29 32 11.5 53 29v21a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z"
          fill="#0B3D91"
          stroke="#0B3D91"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="m22.5 36.5 6.5 6.5 13.5-14"
          fill="none"
          stroke="#7FE7D6"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <text
        x="76"
        y="47"
        fill="#0B3D91"
        fontSize="33"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="-0.5"
      >
        SamaPlace
      </text>
    </svg>
  );
}

export function OccupantPortal({ controller, tenantName }: OccupantPortalProps) {
  const { t, i18n } = useTranslation('occupant-portal');
  const location = useLocation();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);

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

  let activeTab: NavTabId = 'accueil';
  if (pathname.startsWith('/portal/payer')) activeTab = 'payer';
  else if (pathname.startsWith('/portal/recus')) activeTab = 'recus';
  else if (pathname.startsWith('/portal/signaler')) activeTab = 'signaler';

  const showDesktopSidebar = spaceViews.length > 0 && !onJoinRoute;
  const locale: SupportedLocale = i18n.language === 'wo' ? 'wo' : 'fr';
  const toggleLanguage = () => switchAppLocale(locale === 'fr' ? 'wo' : 'fr');

  function handleNav(id: NavTabId) {
    navigate(NAV_TARGETS[id]);
  }

  function chooseSpace(leaseId: string) {
    selectSpace(leaseId);
    setSheetOpen(false);
    navigate('/portal/accueil');
  }

  const isHomeRoute = pathname === '/portal' || pathname === '/portal/' || pathname.startsWith('/portal/accueil');

  return (
    <div className="op-home-scope">
      <div
        className={`op-shell ${hiddenNav ? 'op-shell--no-nav' : ''} ${
          showDesktopSidebar ? 'op-shell--with-sidebar' : ''
        }`}
      >
        {showDesktopSidebar && (
          <aside className="op-shell-sidebar" aria-label={t('nav.ariaLabel')}>
            <SamaPlaceWordmark />

            <div>
              <span className="op-sidebar-space-label">{t('home.mySpaceLabel')}</span>
              <button
                type="button"
                className="op-sidebar-space-btn"
                onClick={() => setSheetOpen(true)}
                aria-haspopup="dialog"
              >
                <span className="op-sidebar-space-title">
                  {selectedView?.space.code ?? t('common.spaceFallback')}
                </span>
                <span className="op-sidebar-space-sub">
                  {tenantName || t('common.spaceFallback')}
                </span>
              </button>
            </div>

            <nav className="op-sidebar-nav" aria-label={t('nav.ariaLabel')}>
              {SIDEBAR_TABS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`op-sidebar-link ${isActive ? 'op-sidebar-link--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNav(item.id)}
                  >
                    <NavSvgIcon id={item.id} size={22} />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>

            <div className="op-sidebar-footer">
              <button
                type="button"
                className="op-sidebar-lang-btn"
                onClick={toggleLanguage}
                aria-label={t('lang.label')}
              >
                FR · Wolof
              </button>

              {occupant && (
                <div className="op-sidebar-user">
                  <span className="op-sidebar-avatar" aria-hidden="true">
                    {initiales(occupant.fullName)}
                  </span>
                  <div className="min-w-0">
                    <p className="op-sidebar-user-name">{occupant.fullName}</p>
                    <p className="op-sidebar-user-phone">
                      {formatTelephone(extractNineDigits(occupant.phone))}
                    </p>
                  </div>
                </div>
              )}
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

        {!hiddenNav && <LiquidGlassNav active={activeTab} onSelect={handleNav} />}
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
