import type { EntityId, PlatformAdminAccount } from '@core/contracts/domain-types';
import type { PlatformAccountAdminPort } from '@core/contracts/ports';
import { auditService } from '@core/audit';
import { db } from '@core/persistence/indexeddb/schema';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { simulateNetworkLatency } from '@core/sandbox';
import { assertPlatformPermission } from '@core/domain-engines/platform-rbac';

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
    return this.ensureAccounts();
  }

  async getPlatformAccount(id: EntityId): Promise<PlatformAdminAccount | null> {
    await simulateNetworkLatency();
    await this.ensureAccounts();
    return (await db.platformAdminAccounts.get(id)) ?? null;
  }

  async updatePlatformAccountStatus(id: EntityId, status: PlatformAdminAccount['status'], reason?: string): Promise<PlatformAdminAccount> {
    await simulateNetworkLatency();
    const actorId = useAuthStore.getState().session?.user.id;
    await assertPlatformPermission(actorId, 'accounts:manage');
    if (!actorId) throw new Error('Session administrateur introuvable.');
    if (status === 'INVITED') throw new Error('Les invitations seront disponibles avec la gestion des rôles.');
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
      action: status === 'ACTIVE' ? 'PLATFORM_ACCOUNT_REACTIVATED' : 'PLATFORM_ACCOUNT_DISABLED',
      entityType: 'PlatformAdminAccount', entityId: id,
      beforeSummary: JSON.stringify({ status: updated.previous.status }),
      afterSummary: JSON.stringify({ status: updated.next.status, reason: reasonText || null }),
    });
    return updated.next;
  }
}

export const localPlatformAccountAdapter = new LocalPlatformAccountAdapter();
