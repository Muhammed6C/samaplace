import type { ExecutionContext } from '@core/contracts/ports';
import { localOccupantLeaseAdapter } from '@modules/occupants-leases/infrastructure/local-occupant-lease.adapter';

export function useOccupantsLeases(ctx: ExecutionContext) {
  return {
    listOccupants: () => localOccupantLeaseAdapter.listOccupants(ctx),
    listLeases: () => localOccupantLeaseAdapter.listLeases(ctx),
    listSpaces: () => localOccupantLeaseAdapter.listSpaces(ctx),
    listInstallments: () => localOccupantLeaseAdapter.listInstallments(ctx),
    createAdjustment: localOccupantLeaseAdapter.createAdjustment.bind(localOccupantLeaseAdapter, ctx),
  };
}
