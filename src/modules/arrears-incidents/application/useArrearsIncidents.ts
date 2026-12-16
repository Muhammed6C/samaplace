import type { ExecutionContext } from '@core/contracts/ports';
import { localIncidentAdapter } from '@modules/arrears-incidents/infrastructure/local-incident.adapter';

export function useArrearsIncidents(ctx: ExecutionContext) {
  return {
    listIncidents: () => localIncidentAdapter.listIncidents(ctx),
    createIncident: localIncidentAdapter.createIncident.bind(localIncidentAdapter, ctx),
  };
}
