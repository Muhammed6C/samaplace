import { useEffect, useState } from 'react';
import type { PaymentIntent } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { usePaymentsReceipts } from '@modules/payments-receipts/application/usePaymentsReceipts';
import { FcfaBadge } from '@shared/ui-primitives/FcfaBadge';
import { Link, useParams } from 'react-router-dom';

export function PaymentsReceiptsPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const { listPaymentIntents, canInitiatePayments } = usePaymentsReceipts(ctx);
  const [intents, setIntents] = useState<PaymentIntent[]>([]);
  const [paymentsEnabled, setPaymentsEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    void listPaymentIntents().then(setIntents);
    void canInitiatePayments().then(setPaymentsEnabled);
  }, [ctx.tenantId]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Paiements Mobile Money &amp; Reçus QR</h1>
      {paymentsEnabled === false && (
        <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Les paiements sont désactivés</p>
          <p className="mt-1">Ajoutez au moins un local, configurez les règles de loyer et vérifiez votre compte d’encaissement.</p>
          <Link className="mt-2 inline-block font-semibold underline" to={`/app/${tenant}/setup`}>Terminer la configuration</Link>
        </div>
      )}
      {intents.length === 0 ? (
        <p className="text-sm text-encre-douce">Aucune transaction enregistrée pour ce tenant.</p>
      ) : (
        <div className="space-y-2">
          {intents.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border bg-carte p-3 text-sm">
              <div>
                <p className="font-semibold">{p.provider} — {p.status}</p>
                <p className="text-xs text-encre-douce">Idempotence : {p.idempotencyKey}</p>
              </div>
              <FcfaBadge amount={p.totalChargedFcfa} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
