import type { BillingRule, Installment, Lease, TenantId } from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort, SetupPort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext } from '@core/persistence/tenant-guard';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';

export interface RentGenerationPlan {
  periodLabel: string;
  toCreate: Installment[];
  skippedCount: number;
  activeLeasesCount: number;
}

export function buildDueDateForPeriod(periodLabel: string, dueDayOfMonth = 5): string {
  const safeDay = Math.min(28, Math.max(1, Math.round(dueDayOfMonth)));
  return `${periodLabel}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Calcule les échéances mensuelles à créer pour les baux actifs sans jamais créer de doublon
 * pour une période donnée (`YYYY-MM`).
 */
export function planMonthlyInstallments(params: {
  tenantId: TenantId;
  periodLabel: string;
  leases: Lease[];
  existingInstallments: Installment[];
  billingRule: BillingRule | null;
  todayIso?: string;
}): RentGenerationPlan {
  const { tenantId, periodLabel, leases, existingInstallments, billingRule } = params;
  const activeLeases = leases.filter((lease) => lease.status === 'ACTIVE');
  const dueDate = buildDueDateForPeriod(periodLabel, billingRule?.dueDayOfMonth ?? 5);
  const today = (params.todayIso ?? new Date().toISOString()).slice(0, 10);

  const existingLeaseIds = new Set(
    existingInstallments
      .filter((inst) => inst.periodLabel === periodLabel || inst.dueDate.startsWith(periodLabel))
      .map((inst) => inst.leaseId)
  );

  const toCreate: Installment[] = [];
  let skippedCount = 0;

  for (const lease of activeLeases) {
    if (existingLeaseIds.has(lease.id)) {
      skippedCount += 1;
      continue;
    }

    toCreate.push({
      id: `inst_${lease.id}_${periodLabel.replace('-', '')}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tenant_id: tenantId,
      leaseId: lease.id,
      periodLabel,
      dueDate,
      dueAmountFcfa: lease.monthlyRentFcfa,
      paidAmountFcfa: 0,
      adjustedAmountFcfa: 0,
      status: dueDate < today ? 'OVERDUE' : 'PENDING',
      version: 1,
    });
  }

  return {
    periodLabel,
    toCreate,
    skippedCount,
    activeLeasesCount: activeLeases.length,
  };
}

/**
 * Génère et persiste les loyers du mois dans IndexedDB sans doublon, avec trace d'audit.
 */
export async function generateAndPersistMonthlyRents(
  ctx: ExecutionContext,
  periodLabel: string,
  setupPort: SetupPort,
  leasesPort: OccupantLeasePort
): Promise<RentGenerationPlan> {
  await simulateNetworkLatency();
  const tenantId = assertWritableContext(ctx, 'génération mensuelle des loyers');

  if (!/^\d{4}-\d{2}$/.test(periodLabel)) {
    throw new Error('Format de période invalide (attendu AAAA-MM).');
  }

  const [leases, existingInstallments, billingRule] = await Promise.all([
    leasesPort.listLeases(ctx),
    leasesPort.listInstallments(ctx),
    setupPort.getBillingRule(ctx),
  ]);

  const plan = planMonthlyInstallments({
    tenantId,
    periodLabel,
    leases,
    existingInstallments,
    billingRule,
  });

  if (plan.toCreate.length > 0) {
    await db.installments.bulkAdd(plan.toCreate);
    await auditService.append({
      tenant_id: tenantId,
      actorUserId: ctx.actorUserId,
      actorRole: 'INSTITUTION_ADMIN',
      supportGrantId: ctx.supportGrantId,
      action: 'RENT_BATCH_GENERATED',
      entityType: 'Installment',
      entityId: periodLabel,
      beforeSummary: `skipped=${plan.skippedCount}`,
      afterSummary: `created=${plan.toCreate.length} (${periodLabel})`,
    });
  }

  return plan;
}
