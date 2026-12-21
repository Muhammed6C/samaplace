import type { AuthSession, EntityId, PlatformAdminAccount, SupportGrant, TenantId } from '@core/contracts/domain-types';
import type { AuthPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { localPrefs } from '@core/persistence/local-storage';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';
import { ensurePlatformAccessDefaults } from '@core/domain-engines/platform-rbac';
import { normalizeSenegalPhone } from '@shared/utils/sn-phone';

async function updatePlatformLastLogin(user: { id: string; fullName: string; phone: string; role: string; status: string }) {
  if (user.role !== 'SAMAPLACE_ADMIN') return;
  await ensurePlatformAccessDefaults();
  const now = new Date().toISOString();
  const id = `acct_${user.id}`;
  const account = await db.platformAdminAccounts.get(id);
  const record: PlatformAdminAccount = account
    ? { ...account, lastLoginAt: now, updatedAt: now }
    : { id, userId: user.id, fullName: user.fullName, phone: user.phone, roleIds: [], status: user.status === 'ACTIVE' ? 'ACTIVE' : 'DISABLED', lastLoginAt: now, createdAt: now, updatedAt: now };
  await db.platformAdminAccounts.put(record);
  await auditService.append({ tenant_id: 'PLATFORM', actorUserId: user.id, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_LOGIN', entityType: 'AuthSession', entityId: user.id, beforeSummary: null, afterSummary: JSON.stringify({ result: 'SUCCESS', method: 'sandbox' }) });
}

export class LocalAuthAdapter implements AuthPort {
  async loginWithCredentials(phone: string, _secret: string): Promise<AuthSession> {
    await simulateNetworkLatency();
    const user = await db.users.where('phone').equals(normalizeSenegalPhone(phone)).first();
    if (!user || user.status !== 'ACTIVE') {
      throw new Error('Compte introuvable ou désactivé.');
    }
    if (user.contactVerificationRequired && !user.emailVerifiedAt && !user.phoneVerifiedAt) {
      throw new Error('Vérifiez votre email avec le lien d’invitation ou votre téléphone avec un code SMS avant de vous connecter.');
    }

    await updatePlatformLastLogin(user);
    const session: AuthSession = {
      sessionId: `sess_${Date.now()}`,
      user,
      activeTenantId: user.tenantId,
      supportGrant: null,
      readOnlyMode: user.role === 'DECIDER',
      authenticatedVia: 'PASSWORD',
      expiresAt: new Date(Date.now() + 8 * 3600_000).toISOString(),
    };
    localPrefs.setSession(session);
    return session;
  }

  async requestOtp(phone: string): Promise<{ challengeId: string; simulatedOtpHint: string }> {
    await simulateNetworkLatency();
    const code = '123456';
    const challengeId = `otp_${Date.now()}`;
    await db.otpChallenges.put({
      challengeId,
      phone: normalizeSenegalPhone(phone),
      code,
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
    });
    return { challengeId, simulatedOtpHint: code };
  }

  async verifyOtp(challengeId: string, code: string): Promise<AuthSession> {
    await simulateNetworkLatency();
    const challenge = await db.otpChallenges.get(challengeId);
    if (!challenge || challenge.code !== code) {
      throw new Error('Code OTP invalide ou expiré.');
    }
    let user = await db.users.where('phone').equals(challenge.phone).first();
    if (!user || user.status !== 'ACTIVE') {
      throw new Error('Aucun occupant associé à ce numéro.');
    }
    if (!user.phoneVerifiedAt) {
      user = { ...user, phoneVerifiedAt: new Date().toISOString() };
      await db.users.put(user);
    }
    await updatePlatformLastLogin(user);
    const session: AuthSession = {
      sessionId: `sess_${Date.now()}`,
      user,
      activeTenantId: user.tenantId,
      supportGrant: null,
      readOnlyMode: false,
      authenticatedVia: 'OTP_SMS',
      expiresAt: new Date(Date.now() + 4 * 3600_000).toISOString(),
    };
    localPrefs.setSession(session);
    return session;
  }

  async startSupportSession(
    superAdminId: EntityId,
    targetTenantId: TenantId,
    reason: string
  ): Promise<AuthSession> {
    const current = localPrefs.getSession();
    if (!current || current.user.role !== 'SAMAPLACE_ADMIN') {
      throw new Error('Accès support réservé à l’Administrateur SamaPlace.');
    }
    const grant: SupportGrant = {
      grantId: `sup_${Date.now()}`,
      superAdminUserId: superAdminId,
      targetTenantId,
      reason,
      readOnly: true,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
    };
    const next: AuthSession = {
      ...current,
      activeTenantId: targetTenantId,
      supportGrant: grant,
      readOnlyMode: true,
    };
    localPrefs.setSession(next);
    await auditService.append({
      tenant_id: targetTenantId,
      actorUserId: superAdminId,
      actorRole: 'SAMAPLACE_ADMIN',
      supportGrantId: grant.grantId,
      action: 'SUPPORT_SESSION_STARTED',
      entityType: 'Tenant',
      entityId: targetTenantId,
      beforeSummary: null,
      afterSummary: `Support lecture seule: ${reason}`,
    });
    return next;
  }

  async endSupportSession(): Promise<AuthSession> {
    const current = localPrefs.getSession();
    if (!current) throw new Error('Aucune session active.');
    const next: AuthSession = {
      ...current,
      activeTenantId: null,
      supportGrant: null,
      readOnlyMode: false,
    };
    localPrefs.setSession(next);
    return next;
  }

  async getCurrentSession(): Promise<AuthSession | null> {
    return localPrefs.getSession();
  }

  async logout(): Promise<void> {
    localPrefs.setSession(null);
  }
}

export const localAuthAdapter = new LocalAuthAdapter();
