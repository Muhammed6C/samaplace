import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import type { AuthSession, Tenant } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { isReadOnlySession } from '@core/domain-engines/rbac';
import { appPorts } from '@app/DependencyContainer';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import {
  useOccupantPortal,
  type OccupantPortalPorts,
} from '@modules/occupant-portal/application/useOccupantPortal';
import { OccupantPortal } from '@modules/occupant-portal/ui/OccupantPortal';

/** Ports injectés : en L2, il suffit de remplacer ces adaptateurs locaux par des adaptateurs HTTP. */
const PORTAL_PORTS: OccupantPortalPorts = {
  leases: appPorts.occupantsLeases,
  payments: appPorts.payments,
  incidents: appPorts.incidents,
  setup: appPorts.setup,
};

function OccupantPortalConnected({
  session,
  tenantName,
  logout,
}: {
  session: AuthSession;
  tenantName: string;
  logout: () => Promise<void>;
}) {
  const ctx = useMemo<ExecutionContext>(
    () => ({
      tenantId: session.activeTenantId ?? null,
      actorUserId: session.user.id,
      readOnly: isReadOnlySession(session),
      supportGrantId: session.supportGrant?.grantId ?? null,
    }),
    [session]
  );

  const controller = useOccupantPortal({ session, ctx, ports: PORTAL_PORTS });

  return <OccupantPortal controller={controller} tenantName={tenantName} onLogout={logout} />;
}

export function OccupantPortalRoute({ activeTenant }: { activeTenant: Tenant | null }) {
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);

  if (!session) return <Navigate to="/login" replace />;

  return (
    <OccupantPortalConnected
      session={session}
      tenantName={activeTenant?.name ?? ''}
      logout={logout}
    />
  );
}
