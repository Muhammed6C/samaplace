import { useEffect, useState } from 'react';
import type { Installment } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useOccupantsLeases } from '@modules/occupants-leases/application/useOccupantsLeases';
import { computeRemainingInstallmentFcfa } from '@modules/occupants-leases/domain/installment-balance';
import { FcfaBadge } from '@shared/ui-primitives/FcfaBadge';

export function OccupantBalancePage({ ctx }: { ctx: ExecutionContext }) {
  const { listInstallments } = useOccupantsLeases(ctx);
  const [items, setItems] = useState<Installment[]>([]);

  useEffect(() => {
    void listInstallments().then(setItems);
  }, [ctx.tenantId]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Solde &amp; Échéances</h1>
      <div className="space-y-2">
        {items.map((inst) => (
          <div key={inst.id} className="flex items-center justify-between rounded-lg border bg-carte p-3 text-sm">
            <div>
              <p className="font-semibold">Période {inst.periodLabel}</p>
              <p className="text-xs text-encre-douce">Échéance : {inst.dueDate} • Statut : {inst.status}</p>
            </div>
            <FcfaBadge amount={computeRemainingInstallmentFcfa(inst)} className="text-primaire" />
          </div>
        ))}
      </div>
    </div>
  );
}
