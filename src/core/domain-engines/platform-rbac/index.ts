import type { PlatformAdminRole, PlatformPermissionCode, PlatformPermissionDefinition } from '@core/contracts/domain-types';
import { db } from '@core/persistence/indexeddb/schema';

export const PLATFORM_PERMISSION_DEFINITIONS: PlatformPermissionDefinition[] = [
  { code: 'dashboard:read', domain: 'dashboard', risk: 'READ' },
  { code: 'clients:read', domain: 'clients', risk: 'READ' }, { code: 'clients:manage', domain: 'clients', risk: 'WRITE' },
  { code: 'subscriptions:read', domain: 'subscriptions', risk: 'READ' }, { code: 'subscriptions:manage', domain: 'subscriptions', risk: 'WRITE' },
  { code: 'promotions:read', domain: 'promotions', risk: 'READ' }, { code: 'promotions:manage', domain: 'promotions', risk: 'WRITE' },
  { code: 'payments:read', domain: 'payments', risk: 'READ' }, { code: 'payments:manage', domain: 'payments', risk: 'SENSITIVE' },
  { code: 'accounts:read', domain: 'accounts', risk: 'READ' }, { code: 'accounts:manage', domain: 'accounts', risk: 'SENSITIVE' },
  { code: 'roles:read', domain: 'roles', risk: 'READ' }, { code: 'roles:manage', domain: 'roles', risk: 'SENSITIVE' },
  { code: 'audit:read', domain: 'audit', risk: 'READ' },
  { code: 'settings:read', domain: 'settings', risk: 'READ' }, { code: 'settings:manage', domain: 'settings', risk: 'SENSITIVE' },
];

export const PLATFORM_PERMISSION_CODES: PlatformPermissionCode[] = PLATFORM_PERMISSION_DEFINITIONS.map(({ code }) => code);

export const SYSTEM_ADMIN_ROLE: PlatformAdminRole = {
  id: 'role_system_admin', name: 'Administrateur système', description: 'Accès complet à la plateforme.',
  permissionCodes: [...PLATFORM_PERMISSION_CODES], status: 'ACTIVE', systemProtected: true,
  createdAt: new Date(0).toISOString(), updatedAt: new Date(0).toISOString(),
};

export const SYSTEM_ADMIN_REQUIRED_PERMISSIONS: PlatformPermissionCode[] = ['dashboard:read', 'clients:manage', 'accounts:manage', 'roles:manage', 'audit:read', 'settings:manage'];

export function preservesSystemAdminAccess(role: PlatformAdminRole): boolean {
  return SYSTEM_ADMIN_REQUIRED_PERMISSIONS.every((code) => role.permissionCodes.includes(code));
}

export async function ensurePlatformAccessDefaults(): Promise<void> {
  if (!(await db.platformAdminRoles.get(SYSTEM_ADMIN_ROLE.id))) await db.platformAdminRoles.put(SYSTEM_ADMIN_ROLE);
  const users = await db.users.where('role').equals('SAMAPLACE_ADMIN').toArray();
  for (const user of users) {
    const id = `acct_${user.id}`;
    const account = await db.platformAdminAccounts.get(id);
    if (!account) {
      const now = new Date().toISOString();
      await db.platformAdminAccounts.put({ id, userId: user.id, fullName: user.fullName, phone: user.phone, roleIds: [SYSTEM_ADMIN_ROLE.id], status: user.status === 'ACTIVE' ? 'ACTIVE' : 'DISABLED', lastLoginAt: null, createdAt: now, updatedAt: now });
    } else if (!account.roleIds.length) {
      await db.platformAdminAccounts.update(id, { roleIds: [SYSTEM_ADMIN_ROLE.id], updatedAt: new Date().toISOString() });
    }
  }
}

export async function getEffectivePlatformPermissions(userId: string): Promise<Set<PlatformPermissionCode>> {
  await ensurePlatformAccessDefaults();
  const account = await db.platformAdminAccounts.where('userId').equals(userId).first();
  if (!account || account.status !== 'ACTIVE') return new Set();
  const roles = await db.platformAdminRoles.bulkGet(account.roleIds);
  return new Set(roles.flatMap((role) => (role?.status === 'ACTIVE' ? role.permissionCodes : [])));
}

export async function hasPlatformPermission(userId: string, permission: PlatformPermissionCode): Promise<boolean> {
  const permissions = await getEffectivePlatformPermissions(userId);
  return permissions.has(permission);
}

export async function assertPlatformPermission(userId: string | null | undefined, permission: PlatformPermissionCode): Promise<void> {
  if (!userId || !(await hasPlatformPermission(userId, permission))) {
    throw new Error(`Permission de plateforme requise : ${permission}.`);
  }
}

export async function assertAnyPlatformPermission(
  userId: string | null | undefined,
  permissions: PlatformPermissionCode[]
): Promise<void> {
  if (!userId) throw new Error(`Permission de plateforme requise : ${permissions.join(' ou ')}.`);
  const effective = await getEffectivePlatformPermissions(userId);
  if (!permissions.some((permission) => effective.has(permission))) {
    throw new Error(`Permission de plateforme requise : ${permissions.join(' ou ')}.`);
  }
}
