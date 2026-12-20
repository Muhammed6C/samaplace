import type {
  EntityId,
  FcfaAmount,
  Installment,
  Lease,
  Occupant,
  PaymentIntent,
  PromiseToPay,
  Space,
} from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';

export type ArrearsBucket = '0-7' | '8-30' | '30+';

export interface OverdueInstallmentDetail {
  installment: Installment;
  spaceCode: string;
  remainingFcfa: number;
  daysLate: number;
  hasVerifyingPayment: boolean;
  activePromise: PromiseToPay | null;
}

export interface OccupantArrearsGroup {
  occupantId: string;
  occupantName: string;
  occupantPhone: string;
  spaceCodes: string[];
  totalRemainingFcfa: number;
  maxDaysLate: number;
  bucket: ArrearsBucket;
  overdueCount: number;
  hasVerifyingPayment: boolean;
  activePromise: PromiseToPay | null;
  installments: OverdueInstallmentDetail[];
}

export function computeDaysLate(dueDate: string, todayIso?: string): number {
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return 0;
  const now = todayIso ? new Date(todayIso) : new Date();
  return Math.max(0, Math.floor((now.getTime() - due.getTime()) / 86_400_000));
}

export function classifyBucket(daysLate: number): ArrearsBucket {
  if (daysLate <= 7) return '0-7';
  if (daysLate <= 30) return '8-30';
  return '30+';
}

export function buildOverdueByOccupant(params: {
  installments: Installment[];
  leases: Lease[];
  occupants: Occupant[];
  spaces: Space[];
  payments: PaymentIntent[];
  promises: PromiseToPay[];
  todayIso?: string;
}): OccupantArrearsGroup[] {
  const { installments, leases, occupants, spaces, payments, promises, todayIso } = params;

  const leaseMap = new Map(leases.map((l) => [l.id, l]));
  const occupantMap = new Map(occupants.map((o) => [o.id, o]));
  const spaceMap = new Map(spaces.map((s) => [s.id, s]));

  const verifyingInstallmentIds = new Set(
    payments.filter((p) => p.status === 'PENDING_24H').map((p) => p.installmentId)
  );

  const activePromiseByInstallment = new Map<string, PromiseToPay>();
  for (const promise of promises) {
    if (promise.status === 'ACTIVE') {
      activePromiseByInstallment.set(promise.installmentId, promise);
    }
  }

  const groupMap = new Map<string, OccupantArrearsGroup>();

  for (const inst of installments) {
    const remainingFcfa = Math.max(0, inst.dueAmountFcfa + inst.adjustedAmountFcfa - inst.paidAmountFcfa);
    if (remainingFcfa <= 0) continue;
    if (inst.status !== 'OVERDUE' && inst.status !== 'PARTIAL') continue;

    const lease = leaseMap.get(inst.leaseId);
    const occupant = lease ? occupantMap.get(lease.occupantId) : undefined;
    const space = lease ? spaceMap.get(lease.spaceId) : undefined;
    const occupantId = occupant?.id ?? lease?.occupantId ?? inst.leaseId;
    const spaceCode = space?.code ?? '—';
    const daysLate = computeDaysLate(inst.dueDate, todayIso);
    const hasVerifyingPayment = verifyingInstallmentIds.has(inst.id);
    const activePromise = activePromiseByInstallment.get(inst.id) ?? null;

    const detail: OverdueInstallmentDetail = {
      installment: inst,
      spaceCode,
      remainingFcfa,
      daysLate,
      hasVerifyingPayment,
      activePromise,
    };

    const existing = groupMap.get(occupantId);
    if (!existing) {
      groupMap.set(occupantId, {
        occupantId,
        occupantName: occupant?.fullName ?? occupantId,
        occupantPhone: occupant?.phone ?? '',
        spaceCodes: [spaceCode],
        totalRemainingFcfa: remainingFcfa,
        maxDaysLate: daysLate,
        bucket: classifyBucket(daysLate),
        overdueCount: 1,
        hasVerifyingPayment,
        activePromise,
        installments: [detail],
      });
    } else {
      existing.totalRemainingFcfa += remainingFcfa;
      existing.maxDaysLate = Math.max(existing.maxDaysLate, daysLate);
      existing.bucket = classifyBucket(existing.maxDaysLate);
      existing.overdueCount += 1;
      if (!existing.spaceCodes.includes(spaceCode)) existing.spaceCodes.push(spaceCode);
      if (hasVerifyingPayment) existing.hasVerifyingPayment = true;
      if (!existing.activePromise && activePromise) existing.activePromise = activePromise;
      existing.installments.push(detail);
    }
  }

  return [...groupMap.values()].sort((a, b) => b.maxDaysLate - a.maxDaysLate);
}

export async function listTenantPromises(ctx: ExecutionContext): Promise<PromiseToPay[]> {
  const tenantId = requireTenantId(ctx);
  return db.promisesToPay.where('tenant_id').equals(tenantId).toArray();
}

export async function createPromiseToPay(
  ctx: ExecutionContext,
  input: {
    installmentId: EntityId;
    promisedAmountFcfa: FcfaAmount;
    promisedDate: string;
  }
): Promise<PromiseToPay> {
  await simulateNetworkLatency();
  const tenantId = assertWritableContext(ctx, 'enregistrement accord échelonné');
  const amount = assertIntegerFcfa(input.promisedAmountFcfa, 'montant promis');
  if (amount <= 0) {
    throw new Error('Le montant promis doit être supérieur à 0 F.');
  }
  if (!input.promisedDate) {
    throw new Error('Choisissez une date convenue pour cet accord.');
  }

  const record: PromiseToPay = {
    id: `prom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    tenant_id: tenantId,
    installmentId: input.installmentId,
    agentUserId: ctx.actorUserId,
    promisedAmountFcfa: amount,
    promisedDate: input.promisedDate,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };

  await db.promisesToPay.add(record);
  await auditService.append({
    tenant_id: tenantId,
    actorUserId: ctx.actorUserId,
    actorRole: 'INSTITUTION_ADMIN',
    supportGrantId: ctx.supportGrantId,
    action: 'PROMISE_TO_PAY_RECORDED',
    entityType: 'Installment',
    entityId: input.installmentId,
    beforeSummary: null,
    afterSummary: `${amount} FCFA le ${input.promisedDate}`,
  });

  return record;
}
