import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Button, Icon, Sheet, formatMontant } from '@shared/design-system';
import type { OccupantPortalController } from '../application/useOccupantPortal';
import { HomeScreen } from './HomeScreen';
import { JoinSpaceScreen } from './JoinSpaceScreen';
import { PaymentFlow } from './PaymentFlow';
import { PortalBottomNav } from './PortalBits';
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
  signaler: '/portal/signaler',
};

export function OccupantPortal({ controller, tenantName, onLogout }: OccupantPortalProps) {
  const { t } = useTranslation('occupant-portal');
  const location = useLocation();
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);

  const { loading, loadError, spaceViews, selectedLeaseId, selectSpace } = controller;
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
  else if (pathname.startsWith('/portal/signaler')) activeTab = 'signaler';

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
      <div className={`op-frame ${hiddenNav ? 'op-frame--no-nav' : ''}`}>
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
