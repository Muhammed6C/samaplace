import type { ExecutionContext } from '@core/contracts/ports';
import { localPaymentAdapter } from '@modules/payments-receipts/infrastructure/local-payment.adapter';

export function usePaymentsReceipts(ctx: ExecutionContext) {
  return {
    canInitiatePayments: () => localPaymentAdapter.canInitiatePayments(ctx),
    initiatePayment: localPaymentAdapter.initiatePayment.bind(localPaymentAdapter, ctx),
    simulateWebhook: localPaymentAdapter.simulateWebhook.bind(localPaymentAdapter, ctx),
    listPaymentIntents: () => localPaymentAdapter.listPaymentIntents(ctx),
    listReceipts: (installmentId?: string) => localPaymentAdapter.listReceipts(ctx, installmentId),
  };
}
