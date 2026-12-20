import type {
  PlatformActivitySeriesPoint,
  PlatformAnalyticsPeriod,
  PlatformAnalyticsQuery,
  PlatformDashboardSummary,
  PlatformMetricAvailability,
  PlatformMetricUnit,
  PlatformMetricValue,
  PlatformPaymentTransaction,
  PlatformPlanPopularity,
  PlatformRevenueSeriesPoint,
  Tenant,
  TenantSubscription,
} from '@core/contracts/domain-types';
import type { PlatformAnalyticsPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { simulateNetworkLatency } from '@core/sandbox';
import { localPrefs } from '@core/persistence/local-storage';
import { assertPlatformPermission } from '@core/domain-engines/platform-rbac';
import { localPaymentAdminAdapter } from '@modules/saas-console/infrastructure/local-payment-admin.adapter';

const DAY_MS = 86_400_000;

function inInterval(iso: string | null | undefined, fromMs: number, toMs: number): boolean {
  if (!iso) return false;
  const ts = Date.parse(iso);
  return Number.isFinite(ts) && ts >= fromMs && ts < toMs;
}

function buildMetric(
  value: number | null,
  previousValue: number | null,
  unit: PlatformMetricUnit,
  availability: PlatformMetricAvailability
): PlatformMetricValue {
  if (value === null) {
    return { value: null, previousValue: null, absoluteChange: null, percentChange: null, unit, availability };
  }
  const absoluteChange = previousValue !== null ? value - previousValue : null;
  const percentChange = previousValue !== null && previousValue !== 0
    ? Math.round(((value - previousValue) / previousValue) * 100)
    : null;
  return { value, previousValue, absoluteChange, percentChange, unit, availability };
}

function computeComparisonPeriod(period: PlatformAnalyticsPeriod, explicit?: PlatformAnalyticsPeriod): PlatformAnalyticsPeriod {
  if (explicit) return explicit;
  const fromMs = Date.parse(period.from);
  const toMs = Date.parse(period.to);
  const duration = Math.max(DAY_MS, toMs - fromMs);
  return {
    from: new Date(fromMs - duration).toISOString(),
    to: new Date(fromMs).toISOString(),
    timeZone: period.timeZone,
  };
}

function aggregateTransactions(payments: PlatformPaymentTransaction[], fromMs: number, toMs: number) {
  let collectedFcfa = 0;
  let refundedFcfa = 0;
  let pendingFcfa = 0;
  let failedPaymentCount = 0;

  for (const payment of payments) {
    if (payment.status === 'SUCCEEDED' && inInterval(payment.settledAt, fromMs, toMs)) {
      collectedFcfa += payment.amountFcfa;
    }
    if (payment.status === 'REFUNDED' && inInterval(payment.refundedAt, fromMs, toMs)) {
      refundedFcfa += payment.amountFcfa;
    }
    if (payment.status === 'PENDING' && inInterval(payment.occurredAt, fromMs, toMs)) {
      pendingFcfa += payment.amountFcfa;
    }
    if (payment.status === 'FAILED' && inInterval(payment.occurredAt, fromMs, toMs)) {
      failedPaymentCount += 1;
    }
  }

  return {
    collectedFcfa,
    refundedFcfa,
    netCollectedFcfa: collectedFcfa - refundedFcfa,
    pendingFcfa,
    failedPaymentCount,
  };
}

function isSubscriptionActiveAt(sub: TenantSubscription, asOfMs: number): boolean {
  const startsMs = Date.parse(sub.startsAt);
  const endsMs = sub.endsAt ? Date.parse(sub.endsAt) : null;
  return sub.status === 'ACTIVE' && startsMs <= asOfMs && (endsMs === null || endsMs > asOfMs);
}

function isTrialActiveAt(sub: TenantSubscription, asOfMs: number): boolean {
  const startsMs = Date.parse(sub.startsAt);
  const endsMs = sub.endsAt ? Date.parse(sub.endsAt) : null;
  return sub.status === 'TRIAL' && startsMs <= asOfMs && (endsMs === null || endsMs > asOfMs);
}

function countActiveClientsAt(tenants: Tenant[], asOfMs: number): number {
  return tenants.filter((t) => t.status === 'ACTIVE' && Date.parse(t.createdAt) <= asOfMs).length;
}

function buildBuckets(period: PlatformAnalyticsPeriod): Array<{ from: string; to: string }> {
  const fromMs = Date.parse(period.from);
  const toMs = Date.parse(period.to);
  const spanDays = (toMs - fromMs) / DAY_MS;

  if (spanDays <= 35) {
    const buckets: Array<{ from: string; to: string }> = [];
    let cursor = fromMs;
    while (cursor < toMs) {
      const next = Math.min(toMs, cursor + DAY_MS);
      buckets.push({ from: new Date(cursor).toISOString(), to: new Date(next).toISOString() });
      cursor = next;
    }
    return buckets;
  }

  const buckets: Array<{ from: string; to: string }> = [];
  const start = new Date(fromMs);
  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();
  while (true) {
    const bucketStart = Math.max(fromMs, Date.UTC(year, month, 1));
    const nextMonthStart = Date.UTC(year, month + 1, 1);
    const bucketEnd = Math.min(toMs, nextMonthStart);
    if (bucketStart < bucketEnd) {
      buckets.push({ from: new Date(bucketStart).toISOString(), to: new Date(bucketEnd).toISOString() });
    }
    if (nextMonthStart >= toMs) break;
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return buckets;
}

export class LocalPlatformAnalyticsAdapter implements PlatformAnalyticsPort {
  async getDashboardSummary(query: PlatformAnalyticsQuery): Promise<PlatformDashboardSummary> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'dashboard:read');
    const asOf = query.asOf ?? new Date().toISOString();
    const asOfMs = Date.parse(asOf);
    const fromMs = Date.parse(query.period.from);
    const toMs = Date.parse(query.period.to);

    // Si la période inclut l'instant présent, comparer sur la durée écoulée équivalente (règle ISSUE-03)
    const effectiveToMs = Math.min(toMs, asOfMs);
    const elapsedDuration = Math.max(0, effectiveToMs - fromMs);
    const comparisonPeriod = query.comparisonPeriod
      ?? (toMs > asOfMs && elapsedDuration > 0
        ? {
            from: new Date(fromMs - elapsedDuration).toISOString(),
            to: new Date(fromMs).toISOString(),
            timeZone: query.period.timeZone,
          }
        : computeComparisonPeriod(query.period));

    const compFromMs = Date.parse(comparisonPeriod.from);
    const compToMs = Date.parse(comparisonPeriod.to);

    const [tenants, subscriptions, payments] = await Promise.all([
      db.tenants.toArray(),
      db.subscriptions.toArray(),
      localPaymentAdminAdapter.listPlatformPayments(),
    ]);

    const currentTx = aggregateTransactions(payments, fromMs, toMs);
    const prevTx = aggregateTransactions(payments, compFromMs, compToMs);

    const activeClientCount = countActiveClientsAt(tenants, asOfMs);
    const prevActiveClientCount = countActiveClientsAt(tenants, compToMs);
    const newClientCount = tenants.filter((t) => inInterval(t.createdAt, fromMs, toMs)).length;
    const prevNewClientCount = tenants.filter((t) => inInterval(t.createdAt, compFromMs, compToMs)).length;

    const activeSubscriptionCount = subscriptions.filter((s) => isSubscriptionActiveAt(s, asOfMs)).length;
    const prevActiveSubscriptionCount = subscriptions.filter((s) => isSubscriptionActiveAt(s, compToMs)).length;
    const trialSubscriptionCount = subscriptions.filter((s) => isTrialActiveAt(s, asOfMs)).length;
    const prevTrialSubscriptionCount = subscriptions.filter((s) => isTrialActiveAt(s, compToMs)).length;

    return {
      period: query.period,
      comparisonPeriod,
      asOf,
      metrics: {
        // Aucune table de factures distincte dans le prototype : valeur nulle + UNAVAILABLE
        invoicedFcfa: buildMetric(null, null, 'XOF', 'UNAVAILABLE'),
        collectedFcfa: buildMetric(currentTx.collectedFcfa, prevTx.collectedFcfa, 'XOF', 'AVAILABLE'),
        refundedFcfa: buildMetric(currentTx.refundedFcfa, prevTx.refundedFcfa, 'XOF', 'AVAILABLE'),
        netCollectedFcfa: buildMetric(currentTx.netCollectedFcfa, prevTx.netCollectedFcfa, 'XOF', 'AVAILABLE'),
        pendingFcfa: buildMetric(currentTx.pendingFcfa, prevTx.pendingFcfa, 'XOF', 'AVAILABLE'),
        activeClientCount: buildMetric(activeClientCount, prevActiveClientCount, 'COUNT', 'PARTIAL'),
        newClientCount: buildMetric(newClientCount, prevNewClientCount, 'COUNT', 'AVAILABLE'),
        activeSubscriptionCount: buildMetric(activeSubscriptionCount, prevActiveSubscriptionCount, 'COUNT', 'PARTIAL'),
        trialSubscriptionCount: buildMetric(trialSubscriptionCount, prevTrialSubscriptionCount, 'COUNT', 'PARTIAL'),
        // Événements de renouvellement/résiliation absents de la source L1 : jamais 0 par défaut
        renewalCount: buildMetric(null, null, 'COUNT', 'UNAVAILABLE'),
        cancellationCount: buildMetric(null, null, 'COUNT', 'UNAVAILABLE'),
        failedPaymentCount: buildMetric(currentTx.failedPaymentCount, prevTx.failedPaymentCount, 'COUNT', 'AVAILABLE'),
      },
    };
  }

  async getRevenueSeries(query: PlatformAnalyticsQuery): Promise<PlatformRevenueSeriesPoint[]> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'dashboard:read');
    const payments = await localPaymentAdminAdapter.listPlatformPayments();
    return buildBuckets(query.period).map((bucket) => {
      const fromMs = Date.parse(bucket.from);
      const toMs = Date.parse(bucket.to);
      const tx = aggregateTransactions(payments, fromMs, toMs);
      return {
        periodFrom: bucket.from,
        periodTo: bucket.to,
        invoicedFcfa: null,
        collectedFcfa: tx.collectedFcfa,
        refundedFcfa: tx.refundedFcfa,
        netCollectedFcfa: tx.netCollectedFcfa,
        pendingFcfa: tx.pendingFcfa,
        availability: 'AVAILABLE',
      };
    });
  }

  async getActivitySeries(query: PlatformAnalyticsQuery): Promise<PlatformActivitySeriesPoint[]> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'dashboard:read');
    const [tenants, subscriptions, payments] = await Promise.all([
      db.tenants.toArray(),
      db.subscriptions.toArray(),
      localPaymentAdminAdapter.listPlatformPayments(),
    ]);

    return buildBuckets(query.period).map((bucket) => {
      const fromMs = Date.parse(bucket.from);
      const toMs = Date.parse(bucket.to);
      const tx = aggregateTransactions(payments, fromMs, toMs);
      return {
        periodFrom: bucket.from,
        periodTo: bucket.to,
        newClientCount: tenants.filter((t) => inInterval(t.createdAt, fromMs, toMs)).length,
        activeSubscriptionCount: subscriptions.filter((s) => isSubscriptionActiveAt(s, toMs)).length,
        failedPaymentCount: tx.failedPaymentCount,
        availability: 'AVAILABLE',
      };
    });
  }

  async getPlanPopularity(query: PlatformAnalyticsQuery): Promise<PlatformPlanPopularity[]> {
    await simulateNetworkLatency();
    await assertPlatformPermission(localPrefs.getSession()?.user.id, 'dashboard:read');
    const asOfMs = Date.parse(query.asOf ?? new Date().toISOString());
    const subscriptions = await db.subscriptions.toArray();
    const active = subscriptions.filter((s) => isSubscriptionActiveAt(s, asOfMs));
    const counts = new Map<string, number>();
    for (const sub of active) {
      counts.set(sub.planId, (counts.get(sub.planId) ?? 0) + 1);
    }
    const total = active.length;
    return [...counts.entries()]
      .map(([planId, subscriptionCount]) => ({
        planId,
        subscriptionCount,
        shareBasisPoints: total > 0 ? Math.round((subscriptionCount / total) * 10_000) : null,
      }))
      .sort((a, b) => b.subscriptionCount - a.subscriptionCount);
  }
}

export const localPlatformAnalyticsAdapter = new LocalPlatformAnalyticsAdapter();
