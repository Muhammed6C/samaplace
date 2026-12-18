import type { ExecutionContext } from '@core/contracts/ports';
import { localSetupAdapter } from '@modules/institution-setup/infrastructure/local-setup.adapter';

export function useInstitutionSetup(ctx: ExecutionContext) {
  return {
    listSites: () => localSetupAdapter.listSites(ctx),
    listSpaces: () => localSetupAdapter.listSpaces(ctx),
    listZones: () => localSetupAdapter.listZones(ctx),
    getBillingRule: () => localSetupAdapter.getBillingRule(ctx),
  };
}
