import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { ModuleCode, PermissionAction, PlatformPermissionCode, Tenant, UserRole } from '@core/contracts/domain-types';
import { canAccessModule, hasPermission } from '@core/domain-engines/rbac';
import { hasPlatformPermission } from '@core/domain-engines/platform-rbac';
import { isEffectivelyOnline } from '@core/sandbox';
import { useAuthStore } from '@modules/auth/application/useAuthStore';

interface RouteGuardProps {
  allowedRoles?: UserRole[];
  requiredModule?: ModuleCode;
  requiredPermission?: PermissionAction;
  requiredPlatformPermission?: PlatformPermissionCode;
  offlineCapable?: boolean;
  activeTenant?: Tenant | null;
  children: ReactNode;
}

/**
 * Pipeline des gardes de sécurité : Connectivité -> Auth -> Licence Tenant -> RBAC.
 */
export function RouteGuard({
  allowedRoles,
  requiredModule,
  requiredPermission,
  requiredPlatformPermission,
  offlineCapable = false,
  activeTenant = null,
  children,
}: RouteGuardProps) {
  const session = useAuthStore((s) => s.session);
  const [platformAllowed, setPlatformAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    if (!requiredPlatformPermission || !session) {
      setPlatformAllowed(null);
      return () => { active = false; };
    }
    setPlatformAllowed(null);
    if (session.user.role !== 'SAMAPLACE_ADMIN') {
      setPlatformAllowed(false);
      return () => { active = false; };
    }
    void hasPlatformPermission(session.user.id, requiredPlatformPermission)
      .then((allowed) => { if (active) setPlatformAllowed(allowed); })
      .catch(() => { if (active) setPlatformAllowed(false); });
    return () => { active = false; };
  }, [requiredPlatformPermission, session]);

  if (!offlineCapable && !isEffectivelyOnline()) {
    return (
      <div className="rounded-lg border border-attente bg-attente-doux p-4 text-sm text-attente">
        Cette section nécessite une connexion active (mode hors-ligne activé dans le bac à sable).
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return (
      <div className="rounded-lg border border-alerte bg-alerte-doux p-4 text-sm text-alerte">
        Accès refusé pour le rôle {session.user.role}.
      </div>
    );
  }

  if (requiredModule && requiredModule !== 'saas-console' && !canAccessModule(activeTenant, requiredModule)) {
    return (
      <div className="rounded-lg border border-bordure-champ bg-ardoise-100 p-4 text-sm text-encre-douce">
        Module non activé pour ce locataire ou locataire suspendu.
      </div>
    );
  }

  if (requiredPermission && !hasPermission(session, requiredPermission)) {
    return (
      <div className="rounded-lg border border-alerte bg-alerte-doux p-4 text-sm text-alerte">
        Permission insuffisante ({requiredPermission}).
      </div>
    );
  }

  if (requiredPlatformPermission && platformAllowed === null) {
    return <p className="text-sm text-encre-douce" aria-busy="true">Vérification des permissions…</p>;
  }
  if (requiredPlatformPermission && !platformAllowed) {
    return <div className="rounded-lg border border-alerte bg-alerte-doux p-4 text-sm text-alerte">Permission de plateforme insuffisante ({requiredPlatformPermission}).</div>;
  }

  return <>{children}</>;
}
