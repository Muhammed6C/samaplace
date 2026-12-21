import type { EntityId, PlatformAdminAccount, User } from '@core/contracts/domain-types';
import type { PlatformAccountAdminPort } from '@core/contracts/ports';
import { auditService } from '@core/audit';
import { db } from '@core/persistence/indexeddb/schema';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { simulateNetworkLatency } from '@core/sandbox';
import { assertAnyPlatformPermission, assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { isValidSenegalMobile, normalizeSenegalPhone } from '@shared/utils/sn-phone';
import { findJoinCode } from '@modules/occupant-portal/domain/join-code';

export class LocalPlatformAccountAdapter implements PlatformAccountAdminPort {
  private async ensureAccounts(): Promise<PlatformAdminAccount[]> {
    const users = await db.users.where('role').equals('SAMAPLACE_ADMIN').toArray();
    const accounts = await db.platformAdminAccounts.toArray();
    const existingUserIds = new Set(accounts.map((account) => account.userId));
    const missing: PlatformAdminAccount[] = users.filter((user) => !existingUserIds.has(user.id)).map((user) => ({
      id: `acct_${user.id}`,
      userId: user.id,
      fullName: user.fullName,
      phone: user.phone,
      roleIds: [],
      status: user.status === 'ACTIVE' ? 'ACTIVE' : 'DISABLED',
      lastLoginAt: null,
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
    }));
    if (missing.length) await db.platformAdminAccounts.bulkPut(missing);
    return [...accounts, ...missing].sort((a, b) => a.fullName.localeCompare(b.fullName, 'fr'));
  }

  async listPlatformAccounts(): Promise<PlatformAdminAccount[]> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['accounts:read', 'accounts:manage', 'roles:read', 'roles:manage']);
    return this.ensureAccounts();
  }

  async getPlatformAccount(id: EntityId): Promise<PlatformAdminAccount | null> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['accounts:read', 'accounts:manage']);
    await this.ensureAccounts();
    return (await db.platformAdminAccounts.get(id)) ?? null;
  }

  async invitePlatformAccount(input: {
    fullName: string;
    phone: string;
    email?: string;
    roleIds: EntityId[];
  }): Promise<PlatformAdminAccount> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'accounts:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    const fullName = input.fullName.trim();
    if (fullName.length < 2) throw new Error('Le nom complet est obligatoire.');
    const normalizedPhone = normalizeSenegalPhone(input.phone);
    if (!isValidSenegalMobile(normalizedPhone)) {
      throw new Error('Saisissez un numéro mobile sénégalais valide (+221XXXXXXXXX).');
    }
    const email = input.email?.trim() || undefined;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Le format du courriel est invalide.');
    }
    const uniqueRoleIds = [...new Set(input.roleIds)];
    if (uniqueRoleIds.length === 0) throw new Error('Attribuez au moins un rôle actif.');

    const created = await db.transaction('rw', [db.platformAdminAccounts, db.platformAdminRoles, db.users], async () => {
      const existingUser = await db.users.where('phone').equals(normalizedPhone).first();
      if (existingUser) throw new Error('Un compte utilisateur existe déjà avec ce numéro.');
      for (const roleId of uniqueRoleIds) {
        const role = await db.platformAdminRoles.get(roleId);
        if (!role || role.status !== 'ACTIVE') throw new Error('Tous les rôles sélectionnés doivent être actifs.');
      }
      const now = new Date().toISOString();
      const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const userId = `usr_admin_${suffix}`;
      const accountId = `acct_${userId}`;
      const user: User = {
        id: userId,
        phone: normalizedPhone,
        fullName,
        role: 'SAMAPLACE_ADMIN',
        tenantId: null,
        preferredLocale: 'fr',
        status: 'DISABLED',
      };
      const account: PlatformAdminAccount = {
        id: accountId,
        userId,
        fullName,
        phone: normalizedPhone,
        email,
        roleIds: uniqueRoleIds,
        status: 'INVITED',
        lastLoginAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await db.users.add(user);
      await db.platformAdminAccounts.add(account);
      return account;
    });

    await auditService.append({
      tenant_id: 'PLATFORM',
      actorUserId: actorId,
      actorRole: 'SAMAPLACE_ADMIN',
      supportGrantId: null,
      action: 'PLATFORM_ACCOUNT_INVITED',
      entityType: 'PlatformAdminAccount',
      entityId: created.id,
      beforeSummary: null,
      afterSummary: JSON.stringify({ fullName: created.fullName, roleIds: created.roleIds, status: created.status }),
    });
    return created;
  }

  async updatePlatformAccountStatus(id: EntityId, status: PlatformAdminAccount['status'], reason?: string): Promise<PlatformAdminAccount> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'accounts:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    if (status === 'INVITED') throw new Error('Un compte actif ou désactivé ne peut pas repasser au statut invité.');
    const reasonText = reason?.trim() ?? '';
    if (status === 'DISABLED' && reasonText.length < 5) throw new Error('Un motif d’au moins 5 caractères est obligatoire.');

    const updated = await db.transaction('rw', [db.platformAdminAccounts, db.users], async () => {
      await this.ensureAccounts();
      const account = await db.platformAdminAccounts.get(id);
      if (!account) throw new Error('Compte administrateur introuvable.');
      if (account.userId === actorId && status === 'DISABLED') throw new Error('Vous ne pouvez pas désactiver votre propre compte.');
      const activeOthers = await db.platformAdminAccounts.where('status').equals('ACTIVE').toArray();
      if (status === 'DISABLED' && account.status === 'ACTIVE' && activeOthers.length <= 1) {
        throw new Error('Le dernier compte actif ne peut pas être désactivé.');
      }
      const now = new Date().toISOString();
      const next = { ...account, status, updatedAt: now };
      await db.platformAdminAccounts.put(next);
      await db.users.update(account.userId, { status: status === 'ACTIVE' ? 'ACTIVE' : 'DISABLED' });
      return { previous: account, next };
    });

    await auditService.append({
      tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null,
      action: status === 'ACTIVE'
        ? updated.previous.status === 'INVITED' ? 'PLATFORM_ACCOUNT_ACTIVATED' : 'PLATFORM_ACCOUNT_REACTIVATED'
        : 'PLATFORM_ACCOUNT_DISABLED',
      entityType: 'PlatformAdminAccount', entityId: id,
      beforeSummary: JSON.stringify({ status: updated.previous.status }),
      afterSummary: JSON.stringify({ status: updated.next.status, reason: reasonText || null }),
    });
    return updated.next;
  }

  async createUserInvitation(input: { firstName: string; lastName: string; phone: string; email: string; role: 'INSTITUTION_ADMIN' | 'OCCUPANT' }): Promise<User> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'accounts:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const email = input.email.trim().toLowerCase();
    const phone = normalizeSenegalPhone(input.phone);
    if (firstName.length < 2 || lastName.length < 2) throw new Error('Renseignez le prénom et le nom.');
    if (!isValidSenegalMobile(phone)) throw new Error('Saisissez un numéro mobile sénégalais valide.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Saisissez une adresse email valide.');
    if (await db.users.where('phone').equals(phone).first()) throw new Error('Un compte existe déjà avec ce numéro.');
    const now = new Date();
    const user: User = {
      id: `usr_member_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      phone, email, emailVerifiedAt: null, phoneVerifiedAt: null, contactVerificationRequired: true,
      invitationToken: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${now.getTime()}_${Math.random().toString(36).slice(2)}`,
      invitationExpiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      fullName: `${firstName} ${lastName}`, role: input.role, tenantId: null, preferredLocale: 'fr', status: 'ACTIVE',
    };
    await db.users.add(user);
    await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_USER_INVITED', entityType: 'User', entityId: user.id, beforeSummary: null, afterSummary: JSON.stringify({ role: user.role, phone: user.phone, email: user.email, status: user.status }) });
    return user;
  }

  async verifyUserInvitation(token: string): Promise<User> {
    const user = await db.users.filter((item) => item.invitationToken === token).first();
    if (!user) throw new Error('Ce lien d’invitation est invalide ou expiré.');
    if (user.emailVerifiedAt) return user;
    if (!user.invitationExpiresAt || Date.parse(user.invitationExpiresAt) <= Date.now()) throw new Error('Ce lien d’invitation est invalide ou expiré.');
    const verified: User = { ...user, emailVerifiedAt: new Date().toISOString() };
    await db.users.put(verified);
    return verified;
  }

  async updateUserRole(userId: EntityId, role: 'INSTITUTION_ADMIN' | 'OCCUPANT'): Promise<User> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'accounts:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    const user = await db.users.get(userId);
    if (!user || !['INSTITUTION_ADMIN', 'OCCUPANT'].includes(user.role)) throw new Error('Compte propriétaire ou occupant introuvable.');
    if (role === 'OCCUPANT' && user.tenantId) {
      const occupant = await db.occupants.where('tenant_id').equals(user.tenantId).filter((item) => normalizeSenegalPhone(item.phone) === normalizeSenegalPhone(user.phone)).first();
      if (!occupant) throw new Error('Ce compte doit d’abord être présent dans la liste des occupants de son espace.');
    }
    const updated = { ...user, role };
    await db.users.put(updated);
    await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actorId, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_USER_ROLE_CHANGED', entityType: 'User', entityId: user.id, beforeSummary: JSON.stringify({ role: user.role }), afterSummary: JSON.stringify({ role }) });
    return updated;
  }

  async linkOccupantAccount(userId: EntityId, joinCode: string): Promise<User> {
    const sessionUserId = useAuthStore.getState().session?.user.id;
    if (sessionUserId !== userId) throw new Error('Connectez-vous au compte occupant à rattacher.');
    const user = await db.users.get(userId);
    if (!user || user.role !== 'OCCUPANT' || user.status !== 'ACTIVE') throw new Error('Ce compte occupant est introuvable ou inactif.');
    const target = findJoinCode(joinCode);
    if (!target) throw new Error('Ce code de rattachement est invalide.');
    const occupant = await db.occupants.get(target.occupantId);
    const tenant = await db.tenants.get(target.tenantId);
    if (!occupant || !tenant || normalizeSenegalPhone(occupant.phone) !== normalizeSenegalPhone(user.phone)) throw new Error('Ce code ne correspond pas au numéro de téléphone de ce compte.');
    const linked = { ...user, tenantId: target.tenantId };
    await db.users.put(linked);
    return linked;
  }
}

export const localPlatformAccountAdapter = new LocalPlatformAccountAdapter();
