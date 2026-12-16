import type {
  AuthSession,
  ModuleCode,
  PermissionAction,
  Tenant,
  UserRole,
} from '@core/contracts/domain-types';

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<PermissionAction>> = {
  SAMAPLACE_ADMIN: new Set<PermissionAction>([
    'tenant:manage',
    'support:impersonate_readonly',
    'setup:read',
    'leases:read',
    'payments:read',
    'analytics:read',
  ]),
  INSTITUTION_ADMIN: new Set<PermissionAction>([
    'setup:write',
    'setup:read',
    'leases:write',
    'leases:read',
    'adjustments:create',
    'payments:read',
    'reconciliation:write',
    'incidents:manage',
    'analytics:read',
  ]),
  DECIDER: new Set<PermissionAction>([
    'setup:read',
    'leases:read',
    'payments:read',
    'analytics:read',
  ]),
  FIELD_AGENT: new Set<PermissionAction>([
    'leases:read',
    'payments:initiate',
    'payments:read',
    'field:tour_execute',
    'incidents:create',
  ]),
  OCCUPANT: new Set<PermissionAction>([
    'leases:read',
    'payments:initiate',
    'payments:read',
    'incidents:create',
  ]),
};

const WRITE_ACTIONS: ReadonlySet<PermissionAction> = new Set([
  'tenant:manage',
  'setup:write',
  'leases:write',
  'adjustments:create',
  'payments:initiate',
  'reconciliation:write',
  'field:tour_execute',
  'incidents:create',
  'incidents:manage',
]);

export function isReadOnlySession(session: AuthSession | null): boolean {
  if (!session) return true;
  if (session.readOnlyMode) return true;
  if (session.supportGrant?.readOnly) return true;
  return session.user.role === 'DECIDER';
}

export function hasPermission(session: AuthSession | null, action: PermissionAction): boolean {
  if (!session) return false;
  if (isReadOnlySession(session) && WRITE_ACTIONS.has(action)) {
    return false;
  }
  return ROLE_PERMISSIONS[session.user.role].has(action);
}

export function canAccessModule(tenant: Tenant | null, moduleCode?: ModuleCode): boolean {
  if (!moduleCode || moduleCode === 'saas-console') return true;
  if (!tenant) return false;
  if (tenant.status !== 'ACTIVE') return false;
  return tenant.enabledModules.includes(moduleCode);
}
