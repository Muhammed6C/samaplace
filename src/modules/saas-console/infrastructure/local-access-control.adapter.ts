import type { EntityId, PlatformAdminRole, PlatformPermissionCode } from '@core/contracts/domain-types';
import type { PlatformAccessControlPort } from '@core/contracts/ports';
import { auditService } from '@core/audit';
import { db } from '@core/persistence/indexeddb/schema';
import { assertAnyPlatformPermission, assertPlatformPermission, ensurePlatformAccessDefaults, PLATFORM_PERMISSION_DEFINITIONS, PLATFORM_PERMISSION_CODES, SYSTEM_ADMIN_REQUIRED_PERMISSIONS, preservesSystemAdminAccess } from '@core/domain-engines/platform-rbac';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { simulateNetworkLatency } from '@core/sandbox';

export class LocalAccessControlAdapter implements PlatformAccessControlPort {
  private async ensureSystemRole() {
    await ensurePlatformAccessDefaults();
  }

  private async ensureFullAdminRemains(roleOverride?: PlatformAdminRole, accountOverride?: { id: string; roleIds: string[] }) {
    const accounts = await db.platformAdminAccounts.where('status').equals('ACTIVE').toArray();
    for (const account of accounts) {
      const roleIds = accountOverride?.id === account.id ? accountOverride.roleIds : account.roleIds;
      const roles = await db.platformAdminRoles.bulkGet(roleIds);
      const permissions = new Set(roles.flatMap((role) => {
        const effective = role?.id === roleOverride?.id ? roleOverride : role;
        return effective?.status === 'ACTIVE' ? effective.permissionCodes : [];
      }));
      if (SYSTEM_ADMIN_REQUIRED_PERMISSIONS.every((permission) => permissions.has(permission))) return;
    }
    throw new Error('Cette modification supprimerait le dernier compte actif ayant les permissions essentielles d’administration.');
  }

  async listPlatformRoles() {
    await simulateNetworkLatency(); await this.ensureSystemRole();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['roles:read', 'roles:manage', 'accounts:read', 'accounts:manage']);
    return db.platformAdminRoles.toArray();
  }

  async listPlatformPermissions() {
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['roles:read', 'roles:manage']);
    return PLATFORM_PERMISSION_DEFINITIONS;
  }

  async savePlatformRole(input: Omit<PlatformAdminRole, 'id' | 'createdAt' | 'updatedAt' | 'systemProtected'> & { id?: EntityId }) {
    await simulateNetworkLatency(); await this.ensureSystemRole();
    await assertPlatformPermission(useAuthStore.getState().session?.user.id, 'roles:manage');
    if (!input.name.trim()) throw new Error('Le nom du rôle est obligatoire.');
    const existing = input.id ? await db.platformAdminRoles.get(input.id) : undefined;
    if (!existing && input.status === 'ARCHIVED') throw new Error('Un nouveau rôle ne peut pas être créé comme archivé.');
    if (existing?.systemProtected && (!preservesSystemAdminAccess({ ...existing, permissionCodes: input.permissionCodes }) || input.status !== 'ACTIVE')) {
      throw new Error('Le rôle système protégé doit garder ses permissions critiques et rester actif.');
    }
    if (input.status === 'ARCHIVED') {
      const accounts = await db.platformAdminAccounts.toArray();
      if (accounts.some((account) => account.status === 'ACTIVE' && account.roleIds.includes(existing?.id ?? ''))) {
        throw new Error('Réaffectez les comptes actifs avant d’archiver ce rôle.');
      }
    }
    const codes = new Set(input.permissionCodes);
    if (codes.size !== input.permissionCodes.length || [...codes].some((code) => !PLATFORM_PERMISSION_CODES.includes(code))) {
      throw new Error('La sélection de permissions contient un doublon ou une permission inconnue.');
    }
    const duplicate = (await db.platformAdminRoles.toArray()).find((role) => role.name.trim().toLocaleLowerCase('fr') === input.name.trim().toLocaleLowerCase('fr') && role.id !== input.id);
    if (duplicate) throw new Error('Un rôle porte déjà ce nom.');
    const now = new Date().toISOString();
    const role: PlatformAdminRole = { ...input, id: input.id ?? `role_${Date.now()}`, createdAt: existing?.createdAt ?? now, updatedAt: now, systemProtected: existing?.systemProtected ?? false };
    await this.ensureFullAdminRemains(role);
    await db.platformAdminRoles.put(role);
    const actorId = useAuthStore.getState().session?.user.id;
    if (actorId) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: existing ? 'PLATFORM_ROLE_UPDATED' : 'PLATFORM_ROLE_CREATED', entityType: 'PlatformAdminRole', entityId: role.id, beforeSummary: existing ? JSON.stringify({ name: existing.name, permissionCodes: existing.permissionCodes }) : null, afterSummary: JSON.stringify({ name: role.name, permissionCodes: role.permissionCodes, status: role.status }) });
    return role;
  }

  async updatePlatformRoleStatus(id: EntityId, status: PlatformAdminRole['status']) {
    await simulateNetworkLatency(); await this.ensureSystemRole();
    await assertPlatformPermission(useAuthStore.getState().session?.user.id, 'roles:manage');
    const current = await db.platformAdminRoles.get(id);
    if (!current) throw new Error('Rôle introuvable.');
    if (current.systemProtected && status !== 'ACTIVE') throw new Error('Le rôle système protégé ne peut pas être archivé.');
    if (status === 'ARCHIVED') {
      const accounts = await db.platformAdminAccounts.toArray();
      if (accounts.some((account) => account.status === 'ACTIVE' && account.roleIds.includes(id))) throw new Error('Réaffectez les comptes actifs avant d’archiver ce rôle.');
    }
    const updated = { ...current, status, updatedAt: new Date().toISOString() };
    await db.platformAdminRoles.put(updated);
    const actorId = useAuthStore.getState().session?.user.id;
    if (actorId) await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: status === 'ARCHIVED' ? 'PLATFORM_ROLE_ARCHIVED' : 'PLATFORM_ROLE_REACTIVATED', entityType: 'PlatformAdminRole', entityId: id, beforeSummary: JSON.stringify({ status: current.status }), afterSummary: JSON.stringify({ status }) });
    return updated;
  }

  async assignPlatformRoles(accountId: EntityId, roleIds: EntityId[]) {
    await simulateNetworkLatency(); await this.ensureSystemRole();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'roles:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    const uniqueIds = [...new Set(roleIds)];
    if (uniqueIds.length !== roleIds.length) throw new Error('Un rôle ne peut pas être attribué deux fois.');
    const account = await db.platformAdminAccounts.get(accountId);
    if (!account) throw new Error('Compte administrateur introuvable.');
    for (const roleId of uniqueIds) {
      const role = await db.platformAdminRoles.get(roleId);
      if (!role || role.status !== 'ACTIVE') throw new Error('Tous les rôles attribués doivent être actifs.');
    }
    const nextRoles = await db.platformAdminRoles.bulkGet(uniqueIds);
    const permissionCodes = new Set(nextRoles.flatMap((role) => role?.permissionCodes ?? []));
    if (account.status === 'ACTIVE' && !SYSTEM_ADMIN_REQUIRED_PERMISSIONS.some((code) => permissionCodes.has(code as PlatformPermissionCode))) {
      throw new Error('Un compte actif doit garder au moins un accès essentiel à l’administration.');
    }
    if (account.userId === actorId && account.status === 'ACTIVE' && !SYSTEM_ADMIN_REQUIRED_PERMISSIONS.every((code) => permissionCodes.has(code))) {
      throw new Error('Vous ne pouvez pas retirer vos propres permissions critiques.');
    }
    const updated = { ...account, roleIds: uniqueIds, updatedAt: new Date().toISOString() };
    await this.ensureFullAdminRemains(undefined, updated);
    await db.platformAdminAccounts.put(updated);
    await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_ACCOUNT_ROLES_CHANGED', entityType: 'PlatformAdminAccount', entityId: accountId, beforeSummary: JSON.stringify({ roleIds: account.roleIds }), afterSummary: JSON.stringify({ roleIds: updated.roleIds }) });
    return updated;
  }
}

export const localAccessControlAdapter = new LocalAccessControlAdapter();
