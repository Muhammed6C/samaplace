import { useEffect, useState } from 'react';
import type { FieldTour, OfflineSyncItem } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useFieldAgent } from '@modules/field-agent/application/useFieldAgent';
import { Button } from '@shared/ui-primitives/Button';

export function FieldTourPage({ ctx }: { ctx: ExecutionContext }) {
  const { getTour, listSyncQueue, flushSyncQueue } = useFieldAgent(ctx);
  const [tour, setTour] = useState<FieldTour | null>(null);
  const [queue, setQueue] = useState<OfflineSyncItem[]>([]);

  useEffect(() => {
    void getTour().then(setTour);
    void listSyncQueue().then(setQueue);
  }, [ctx.tenantId]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Tournée Agent (Hors-ligne prêt)</h1>
        <Button onClick={() => void flushSyncQueue().then(() => listSyncQueue().then(setQueue))}>
          Synchroniser ({queue.filter((q) => q.status === 'PENDING').length})
        </Button>
      </div>
      <div className="rounded-lg border bg-carte p-4 text-sm">
        <p className="font-semibold">Échéances priorisées par retard :</p>
        <p className="mt-1 text-encre-douce">{tour?.installmentIdsOrdered.join(' → ') || 'Aucune échéance due'}</p>
      </div>
    </div>
  );
}
