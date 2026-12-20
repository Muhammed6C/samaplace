import type { EntityId, MobileMoneyProvider } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { buildPaymentIdempotencyKey, generateAttemptNonce } from '@core/domain-engines/idempotency';
import { adaptateurPaiementSandbox } from '../infrastructure/adaptateur-paiement-sandbox';

/** Cas d'usage : l'UI ne connaît ni IndexedDB ni le simulateur. */
export async function utiliserPaiement(ctx: ExecutionContext, input: { echeanceId: EntityId; moyen: MobileMoneyProvider; telephone: string; role: Parameters<typeof adaptateurPaiementSandbox.initiatePayment>[1]['initiatedByRole'] }) {
  if (!ctx.tenantId) throw new Error('Aucun espace actif.');
  return adaptateurPaiementSandbox.initiatePayment(ctx, {
    installmentId: input.echeanceId, provider: input.moyen, payerPhone: input.telephone,
    initiatedByRole: input.role,
    idempotencyKey: buildPaymentIdempotencyKey(ctx.tenantId, input.echeanceId, generateAttemptNonce()),
  });
}
