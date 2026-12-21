import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import type { Tenant, User } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { appPorts } from '@app/DependencyContainer';
import { AppShell } from '@app/AppShell/AppShell';
import { RouteGuard } from '@app/Router/RouteGuard';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { AuthLoginPage } from '@modules/auth/ui/AuthLoginPage';

const DesignSystemPage = lazy(() =>
  import('@app/DesignSystem/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);

const SaasConsolePage = lazy(() =>
  import('@modules/saas-console/ui/SaasConsolePage').then((m) => ({ default: m.SaasConsolePage }))
);
const SaasTenantsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasTenantsPage').then((m) => ({ default: m.SaasTenantsPage }))
);
const SaasTenantDetailPage = lazy(() =>
  import('@modules/saas-console/ui/SaasTenantDetailPage').then((m) => ({ default: m.SaasTenantDetailPage }))
);
const SaasPlansPage = lazy(() =>
  import('@modules/saas-console/ui/SaasPlansPage').then((m) => ({ default: m.SaasPlansPage }))
);
const SaasSubscriptionsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasSubscriptionsPage').then((m) => ({ default: m.SaasSubscriptionsPage }))
);
const SaasPromotionsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasPromotionsPage').then((m) => ({ default: m.SaasPromotionsPage }))
);
const SaasPaymentsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasPaymentsPage').then((m) => ({ default: m.SaasPaymentsPage }))
);
const SaasPaymentSettingsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasPaymentSettingsPage').then((m) => ({ default: m.SaasPaymentSettingsPage }))
);
const SaasAccountsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasAccountsPage').then((m) => ({ default: m.SaasAccountsPage }))
);
const AccountInvitationPage = lazy(() =>
  import('@modules/saas-console/ui/AccountInvitationPage').then((m) => ({ default: m.AccountInvitationPage }))
);
const OccupantAccountLinkPage = lazy(() =>
  import('@modules/saas-console/ui/OccupantAccountLinkPage').then((m) => ({ default: m.OccupantAccountLinkPage }))
);
const SaasRolesPage = lazy(() =>
  import('@modules/saas-console/ui/SaasRolesPage').then((m) => ({ default: m.SaasRolesPage }))
);
const SaasPlatformSettingsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasPlatformSettingsPage').then((m) => ({ default: m.SaasPlatformSettingsPage }))
);
const SaasAuditLogsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasAuditLogsPage').then((m) => ({ default: m.SaasAuditLogsPage }))
);
const SaasTrialSettingsPage = lazy(() =>
  import('@modules/saas-console/ui/SaasTrialSettingsPage').then((m) => ({ default: m.SaasTrialSettingsPage }))
);
const OwnerRegistrationPage = lazy(() =>
  import('@modules/saas-console/ui/OwnerRegistrationPage').then((m) => ({ default: m.OwnerRegistrationPage }))
);
const InstitutionSetupPage = lazy(() =>
  import('@modules/institution-setup/ui/InstitutionSetupPage').then((m) => ({
    default: m.InstitutionSetupPage,
  }))
);
const InstitutionSetupChecklistPage = lazy(() =>
  import('@modules/institution-setup/ui/InstitutionSetupChecklistPage').then((m) => ({
    default: m.InstitutionSetupChecklistPage,
  }))
);
const SpacesImportPage = lazy(() =>
  import('@modules/institution-setup/ui/SpacesImportPage').then((m) => ({ default: m.SpacesImportPage }))
);
const RentRulesPage = lazy(() =>
  import('@modules/institution-setup/ui/RentRulesPage').then((m) => ({ default: m.RentRulesPage }))
);
const PayoutSettingsPage = lazy(() =>
  import('@modules/institution-setup/ui/PayoutSettingsPage').then((m) => ({ default: m.PayoutSettingsPage }))
);
const TeamSettingsPage = lazy(() =>
  import('@modules/institution-setup/ui/TeamSettingsPage').then((m) => ({ default: m.TeamSettingsPage }))
);
const OccupantBalancePage = lazy(() =>
  import('@modules/occupants-leases/ui/OccupantBalancePage').then((m) => ({
    default: m.OccupantBalancePage,
  }))
);
const OccupantPortalRoute = lazy(() =>
  import('@app/OccupantPortal/OccupantPortalRoute').then((m) => ({
    default: m.OccupantPortalRoute,
  }))
);
const FieldTourPage = lazy(() =>
  import('@modules/field-agent/ui/FieldTourPage').then((m) => ({ default: m.FieldTourPage }))
);
const ArrearsIncidentsPage = lazy(() =>
  import('@modules/arrears-incidents/ui/ArrearsIncidentsPage').then((m) => ({
    default: m.ArrearsIncidentsPage,
  }))
);
const AnalyticsDashboardPage = lazy(() =>
  import('@modules/analytics-reconciliation/ui/AnalyticsDashboardPage').then((m) => ({
    default: m.AnalyticsDashboardPage,
  }))
);
const PublicHomePage = lazy(() =>
  import('@modules/public-listings/ui/public/PublicHomePage').then((m) => ({ default: m.PublicHomePage }))
);
const PublicListingsPage = lazy(() =>
  import('@modules/public-listings/ui/public/PublicListingsPage').then((m) => ({ default: m.PublicListingsPage }))
);
const PublicListingDetailPage = lazy(() =>
  import('@modules/public-listings/ui/public/PublicListingDetailPage').then((m) => ({ default: m.PublicListingDetailPage }))
);
const OwnerListingsPage = lazy(() =>
  import('@modules/public-listings/ui/owner/OwnerListingsPage').then((m) => ({ default: m.OwnerListingsPage }))
);
const ProprietaireWorkspacePage = lazy(() =>
  import('@modules/proprietaire/ui/ProprietaireWorkspacePage').then((m) => ({
    default: m.ProprietaireWorkspacePage,
  }))
);

function RoleHomeRedirect() {
  const session = useAuthStore((s) => s.session);
  if (!session) return <Navigate to="/login" replace />;

  const nextRoute = sessionStorage.getItem('samaplace:next_route');
  if (nextRoute) {
    return <Navigate to={nextRoute} replace />;
  }

  switch (session.user.role) {
    case 'SAMAPLACE_ADMIN':
      return <Navigate to="/saas" replace />;
    case 'INSTITUTION_ADMIN':
      return session.activeTenantId ? <Navigate to="/app/marche-sandaga/dashboard" replace /> : <Navigate to="/register" replace />;
    case 'DECIDER':
      return <Navigate to="/app/marche-sandaga/dashboard" replace />;
    case 'FIELD_AGENT':
      return <Navigate to="/field/tour" replace />;
    case 'OCCUPANT':
      return session.activeTenantId ? <Navigate to="/portal/accueil" replace /> : <Navigate to="/portal/link" replace />;
  }
}

function OwnerRegistrationRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginDemo = useAuthStore((state) => state.loginDemo);
  const invitedUser = (location.state as { invitedUser?: User } | null)?.invitedUser;
  return (
    <OwnerRegistrationPage
      invitedUser={invitedUser}
      onRegistered={async ({ tenant, owner }) => {
        await loginDemo(owner.phone);
        navigate(`/app/${tenant.slug}/setup`, { replace: true });
      }}
    />
  );
}

export function AppRouter() {
  const session = useAuthStore((s) => s.session);
  const [activeTenant, setActiveTenant] = useState<Tenant | null>(null);

  useEffect(() => {
    const slugOrId = session?.activeTenantId;
    if (!slugOrId) {
      setActiveTenant(null);
      return;
    }
    void appPorts.tenants.listTenants().then((all) => {
      setActiveTenant(all.find((t) => t.id === slugOrId || t.slug === slugOrId) ?? null);
    });
  }, [session?.activeTenantId]);

  const ctx: ExecutionContext = {
    tenantId: session?.activeTenantId ?? null,
    actorUserId: session?.user.id ?? 'anonymous',
    readOnly: isReadOnlySession(session),
    supportGrantId: session?.supportGrant?.grantId ?? null,
  };

  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<p className="text-sm text-encre-douce">Chargement du module...</p>}>
          <Routes>
            <Route path="/" element={session?.user.role === 'SAMAPLACE_ADMIN' ? <Navigate to="/saas" replace /> : <PublicHomePage />} />
            <Route path="/annonces" element={session?.user.role === 'SAMAPLACE_ADMIN' ? <Navigate to="/saas" replace /> : <PublicListingsPage />} />
            <Route path="/annonces/:slug" element={session?.user.role === 'SAMAPLACE_ADMIN' ? <Navigate to="/saas" replace /> : <PublicListingDetailPage />} />
            <Route path="/design-system" element={session?.user.role === 'SAMAPLACE_ADMIN' ? <Navigate to="/saas" replace /> : <DesignSystemPage />} />
            <Route path="/login" element={session ? <RoleHomeRedirect /> : <AuthLoginPage />} />
            <Route path="/register" element={<OwnerRegistrationRoute />} />
            <Route path="/invitation/:token" element={<AccountInvitationPage />} />

            <Route
              path="/saas"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="dashboard:read">
                  <SaasConsolePage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/tenants"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="clients:read">
                  <SaasTenantsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/tenants/:tenantId"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="clients:manage">
                  <SaasTenantDetailPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/subscriptions"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="subscriptions:read">
                  <SaasSubscriptionsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/plans"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="subscriptions:manage">
                  <SaasPlansPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/promotions"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="promotions:manage">
                  <SaasPromotionsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/payments"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="payments:read">
                  <SaasPaymentsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/settings/payments"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="payments:manage">
                  <SaasPaymentSettingsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/accounts"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="accounts:manage">
                  <SaasAccountsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/roles"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="roles:manage">
                  <SaasRolesPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/permissions"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="roles:read">
                  <SaasRolesPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/settings"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="settings:manage">
                  <SaasPlatformSettingsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/audit-logs"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="audit:read">
                  <SaasAuditLogsPage />
                </RouteGuard>
              }
            />
            <Route
              path="/saas/settings/trial"
              element={
                <RouteGuard allowedRoles={['SAMAPLACE_ADMIN']} requiredPermission="tenant:manage" requiredPlatformPermission="settings:manage">
                  <SaasTrialSettingsPage />
                </RouteGuard>
              }
            />

            <Route
              path="/proprietaire"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'SAMAPLACE_ADMIN']}
                  requiredModule="institution-setup"
                  requiredPermission="setup:read"
                  activeTenant={activeTenant}
                >
                  <ProprietaireWorkspacePage
                    ctx={ctx}
                    setupPort={appPorts.setup}
                    leasesPort={appPorts.occupantsLeases}
                    paymentsPort={appPorts.payments}
                    incidentsPort={appPorts.incidents}
                    auditPort={appPorts.audit}
                    ownerName={session?.user.fullName ?? 'Propriétaire'}
                    onLogout={() => void useAuthStore.getState().logout()}
                  />
                </RouteGuard>
              }
            />

            <Route
              path="/app/:tenant/dashboard"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="analytics-reconciliation"
                  requiredPermission="analytics:read"
                  activeTenant={activeTenant}
                >
                  <AnalyticsDashboardPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/setup"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="institution-setup"
                  requiredPermission="setup:read"
                  activeTenant={activeTenant}
                >
                  <InstitutionSetupChecklistPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/properties"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="institution-setup"
                  requiredPermission="setup:read"
                  activeTenant={activeTenant}
                >
                  <InstitutionSetupPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/listings"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="public-listings"
                  activeTenant={activeTenant}
                >
                  <OwnerListingsPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/listings/new"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="public-listings"
                  requiredPermission="setup:write"
                  activeTenant={activeTenant}
                >
                  <OwnerListingsPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/listings/:listingId/edit"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="public-listings"
                  requiredPermission="setup:write"
                  activeTenant={activeTenant}
                >
                  <OwnerListingsPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/setup/import"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN']}
                  requiredModule="institution-setup"
                  requiredPermission="setup:write"
                  activeTenant={activeTenant}
                >
                  <SpacesImportPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/settings/rent"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN']}
                  requiredModule="institution-setup"
                  requiredPermission="setup:write"
                  activeTenant={activeTenant}
                >
                  <RentRulesPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/settings/payouts"
              element={
                <RouteGuard allowedRoles={['INSTITUTION_ADMIN']} requiredModule="institution-setup" requiredPermission="setup:write" activeTenant={activeTenant}>
                  <PayoutSettingsPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/settings/team"
              element={
                <RouteGuard allowedRoles={['INSTITUTION_ADMIN']} requiredModule="institution-setup" requiredPermission="setup:write" activeTenant={activeTenant}>
                  <TeamSettingsPage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/occupants"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="occupants-leases"
                  requiredPermission="leases:read"
                  activeTenant={activeTenant}
                >
                  <OccupantBalancePage ctx={ctx} />
                </RouteGuard>
              }
            />
            <Route
              path="/app/:tenant/arrears"
              element={
                <RouteGuard
                  allowedRoles={['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN']}
                  requiredModule="arrears-incidents"
                  requiredPermission="analytics:read"
                  activeTenant={activeTenant}
                >
                  <ArrearsIncidentsPage ctx={ctx} />
                </RouteGuard>
              }
            />

            <Route
              path="/field/tour"
              element={
                <RouteGuard
                  allowedRoles={['FIELD_AGENT']}
                  requiredModule="field-agent"
                  requiredPermission="field:tour_execute"
                  offlineCapable
                  activeTenant={activeTenant}
                >
                  <FieldTourPage ctx={ctx} />
                </RouteGuard>
              }
            />

            <Route path="/portal/balance" element={<Navigate to="/portal/accueil" replace />} />
            <Route path="/portal/pay" element={<Navigate to="/portal/payer" replace />} />
            <Route path="/portal/link" element={<RouteGuard allowedRoles={['OCCUPANT']}><OccupantAccountLinkPage /></RouteGuard>} />
            <Route
              path="/portal/*"
              element={
                <RouteGuard
                  allowedRoles={['OCCUPANT']}
                  requiredModule="occupants-leases"
                  requiredPermission="leases:read"
                  offlineCapable
                  activeTenant={activeTenant}
                >
                  <OccupantPortalRoute activeTenant={activeTenant} />
                </RouteGuard>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
}
