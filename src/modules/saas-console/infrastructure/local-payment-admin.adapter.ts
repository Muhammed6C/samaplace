import type { EntityId, PlatformPaymentSettings, PlatformPaymentTransaction } from '@core/contracts/domain-types';
import type { PlatformPaymentAdminPort } from '@core/contracts/ports';
import { adminDashboardDemoTenants } from '@data/platform/admin-dashboard-demo';
import { simulateNetworkLatency } from '@core/sandbox';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { assertAnyPlatformPermission, assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { auditService } from '@core/audit';

const providers = ['WAVE', 'ORANGE_MONEY', 'FREE_MONEY'] as const;
const statuses: PlatformPaymentTransaction['status'][] = ['SUCCEEDED', 'SUCCEEDED', 'SUCCEEDED', 'PENDING', 'FAILED', 'REFUNDED', 'DISPUTED'];

/** Transactions fictives pour explorer les vues du prototype ; elles ne correspondent à aucun mouvement financier réel. */
const demoTransactions: PlatformPaymentTransaction[] = Array.from({ length: 48 }, (_, index) => {
  const tenant = adminDashboardDemoTenants[index % adminDashboardDemoTenants.length] ?? adminDashboardDemoTenants[0]!;
  // Répartir des transactions récentes (décembre 2026) et historiques (fin 2025 à novembre 2026)
  const occurredDate = index < 14
    ? new Date(Date.UTC(2026, 11, 19 - index, 9 + (index % 8)))
    : index < 42
      ? new Date(Date.UTC(2026, 11 - ((index - 14) % 12), 2 + ((index * 3) % 25), 10 + (index % 7)))
      : new Date(Date.UTC(2025, 11, 5 + ((index - 42) * 3), 10));
  const occurredAt = occurredDate.toISOString();
  const status = statuses[index % statuses.length] ?? 'SUCCEEDED';
  const provider = providers[index % providers.length] ?? 'WAVE';
  const amountFcfa = 15_000 + ((index * 7_500) % 90_000);
  return {
    id: `pay_demo_${String(index + 1).padStart(3, '0')}`,
    tenantId: tenant.id,
    subscriptionId: `sub_demo_${String((index % adminDashboardDemoTenants.length) + 1).padStart(2, '0')}`,
    amountFcfa,
    feeFcfa: Math.round(amountFcfa * 0.01),
    currencyCode: 'XOF',
    provider,
    status,
    occurredAt,
    settledAt: status === 'SUCCEEDED' || status === 'REFUNDED' ? new Date(Date.parse(occurredAt) + 90_000).toISOString() : null,
    refundedAt: status === 'REFUNDED' ? new Date(Date.parse(occurredAt) + 86_400_000).toISOString() : null,
    failureCode: status === 'FAILED' ? 'DEMO_DECLINED' : status === 'DISPUTED' ? 'DEMO_REVIEW' : null,
  };
});

const SETTINGS_KEY = 'samaplace:platform:payment-settings:v1';
const DEFAULT_SETTINGS: PlatformPaymentSettings = { enabledProviders: ['WAVE', 'ORANGE_MONEY', 'FREE_MONEY'], gracePeriodDays: 3, feePercentBasisPoints: 0, updatedByUserId: 'system', updatedAt: new Date(0).toISOString() };

export class LocalPaymentAdminAdapter implements PlatformPaymentAdminPort {
  async listPlatformPayments(filters: { tenantId?: string; status?: PlatformPaymentTransaction['status']; from?: string; to?: string } = {}) {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['payments:read', 'payments:manage', 'clients:read', 'clients:manage', 'dashboard:read']);
    return demoTransactions.filter((payment) =>
      (!filters.tenantId || payment.tenantId === filters.tenantId)
      && (!filters.status || payment.status === filters.status)
      && (!filters.from || payment.occurredAt >= filters.from)
      && (!filters.to || payment.occurredAt < filters.to)
    ).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  }

  async getPlatformPayment(id: EntityId) {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['payments:read', 'payments:manage']);
    return demoTransactions.find((payment) => payment.id === id) ?? null;
  }

  async getPaymentSettings(): Promise<PlatformPaymentSettings> {
    await simulateNetworkLatency();
    await assertAnyPlatformPermission(useAuthStore.getState().session?.user.id, ['payments:read', 'payments:manage']);
    const raw = globalThis.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    try {
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as PlatformPaymentSettings) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  async savePaymentSettings(input: Omit<PlatformPaymentSettings, 'updatedAt' | 'updatedByUserId'>): Promise<PlatformPaymentSettings> {
    await simulateNetworkLatency();
    await assertPlatformPermission(useAuthStore.getState().session?.user.id, 'payments:manage');
    if (!input.enabledProviders.length) throw new Error('Activez au moins un moyen de paiement.');
    if (!Number.isInteger(input.gracePeriodDays) || input.gracePeriodDays < 0 || input.gracePeriodDays > 90) {
      throw new Error('Le délai de grâce doit être compris entre 0 et 90 jours.');
    }
    if (!Number.isInteger(input.feePercentBasisPoints) || input.feePercentBasisPoints < 0 || input.feePercentBasisPoints > 10000) {
      throw new Error('Les frais doivent être compris entre 0 % et 100 %.');
    }
    const actor = useAuthStore.getState().session?.user.id;
    if (!actor) throw new Error('Session administrateur introuvable.');
    const settings: PlatformPaymentSettings = { ...input, updatedByUserId: actor, updatedAt: new Date().toISOString() };
    globalThis.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    await auditService.append({ tenant_id: 'PLATFORM', actorUserId: actor, actorRole: 'SAMAPLACE_ADMIN', supportGrantId: null, action: 'PLATFORM_PAYMENT_SETTINGS_UPDATED', entityType: 'PlatformPaymentSettings', entityId: 'payment-settings', beforeSummary: null, afterSummary: JSON.stringify({ enabledProviders: settings.enabledProviders, gracePeriodDays: settings.gracePeriodDays, feePercentBasisPoints: settings.feePercentBasisPoints }) });
    return settings;
  }
}

export const localPaymentAdminAdapter = new LocalPaymentAdminAdapter();
