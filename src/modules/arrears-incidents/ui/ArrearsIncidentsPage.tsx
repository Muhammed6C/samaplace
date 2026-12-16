import { useEffect, useState } from 'react';
import type { Incident } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useArrearsIncidents } from '@modules/arrears-incidents/application/useArrearsIncidents';

export function ArrearsIncidentsPage({ ctx }: { ctx: ExecutionContext }) {
  const { listIncidents } = useArrearsIncidents(ctx);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    void listIncidents().then(setIncidents);
  }, [ctx.tenantId]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Impayés &amp; Signalements</h1>
      {incidents.length === 0 ? (
        <p className="text-sm text-encre-douce">Aucun signalement ouvert pour ce locataire.</p>
      ) : (
        <ul className="space-y-2">
          {incidents.map((inc) => (
            <li key={inc.id} className="rounded-lg border bg-carte p-3 text-sm">
              <span className="font-semibold">{inc.category}</span> — {inc.description} ({inc.status})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
