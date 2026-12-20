import type { ExecutionContext } from '@core/contracts/ports';
import { adaptateurPaiementSandbox } from '@modules/payments-receipts/infrastructure/adaptateur-paiement-sandbox';

export function usePaymentsReceipts(ctx: ExecutionContext) {
  return {
    canInitiatePayments: () => adaptateurPaiementSandbox.canInitiatePayments(ctx),
    initiatePayment: adaptateurPaiementSandbox.initiatePayment.bind(adaptateurPaiementSandbox, ctx),
    simulateWebhook: adaptateurPaiementSandbox.simulateWebhook.bind(adaptateurPaiementSandbox, ctx),
    listPaymentIntents: () => adaptateurPaiementSandbox.listPaymentIntents(ctx),
  };
}
