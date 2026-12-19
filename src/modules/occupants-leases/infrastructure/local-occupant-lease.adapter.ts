import type { Adjustment, EntityId, FcfaAmount, Installment, Lease, Occupant, Space } from '@core/contracts/domain-types';
import type { ExecutionContext, OccupantLeasePort } from '@core/contracts/ports';
import { db } from '@core/persistence/indexeddb/schema';
import { assertWritableContext, requireTenantId } from '@core/persistence/tenant-guard';
import { addFcfa, assertIntegerFcfa } from '@core/domain-engines/fcfa-money';
import { auditService } from '@core/audit';
import { simulateNetworkLatency } from '@core/sandbox';

export class LocalOccupantLeaseAdapter implements OccupantLeasePort {
  async listOccupants(ctx: ExecutionContext): Promise<Occupant[]> {
    const tenantId = requireTenantId(ctx);
    return db.occupants.where('tenant_id').equals(tenantId).toArray();
  }

  async listLeases(ctx: ExecutionContext): Promise<Lease[]> {
    const tenantId = requireTenantId(ctx);
    return db.leases.where('tenant_id').equals(tenantId).toArray();
  }

  async listSpaces(ctx: ExecutionContext): Promise<Space[]> {
    const tenantId = requireTenantId(ctx);
    return db.spaces.where('tenant_id').equals(tenantId).toArray();
  }

  async listInstallments(ctx: ExecutionContext, leaseId?: EntityId): Promise<Installment[]> {
    const tenantId = requireTenantId(ctx);
    const items = await db.installments.where('tenant_id').equals(tenantId).toArray();
    return leaseId ? items.filter((i) => i.leaseId === leaseId) : items;
  }

  async createAdjustment(
    ctx: ExecutionContext,
    input: { installmentId: EntityId; type: 'CREDIT' | 'DEBIT'; amountFcfa: FcfaAmount; reason: string }
  ): Promise<Adjustment> {
    await simulateNetworkLatency();
    const tenantId = assertWritableContext(ctx, 'création ajustement comptable');
    if (!input.reason.trim()) {
      throw new Error('Un motif explicite est obligatoire pour tout ajustement.');
    }
    const amount = assertIntegerFcfa(input.amountFcfa, 'ajustement');
    const inst = await db.installments.get(input.installmentId);
    if (!inst || inst.tenant_id !== tenantId) {
      throw new Error('Échéance introuvable pour ce locataire.');
    }

    const signedDelta = input.type === 'DEBIT' ? amount : -amount;
    const adj: Adjustment = {
      id: `adj_${Date.now()}`,
      tenant_id: tenantId,
      installmentId: input.installmentId,
      type: input.type,
      amountFcfa: amount,
      reason: input.reason.trim(),
      createdByUserId: ctx.actorUserId,
      createdAt: new Date().toISOString(),
    };

    await db.adjustments.add(adj);
    await db.installments.update(inst.id, {
      adjustedAmountFcfa: addFcfa(inst.adjustedAmountFcfa, signedDelta),
      version: inst.version + 1,
    });

    await auditService.append({
      tenant_id: tenantId,
      actorUserId: ctx.actorUserId,
      actorRole: 'INSTITUTION_ADMIN',
      supportGrantId: ctx.supportGrantId,
      action: 'ADJUSTMENT_CREATED',
      entityType: 'Installment',
      entityId: inst.id,
      beforeSummary: `adjusted=${inst.adjustedAmountFcfa}`,
      afterSummary: `${input.type} ${amount} FCFA (${adj.reason})`,
    });

    return adj;
  }
}

export const localOccupantLeaseAdapter = new LocalOccupantLeaseAdapter();
