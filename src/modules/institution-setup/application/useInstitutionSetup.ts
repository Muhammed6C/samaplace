import type { ExecutionContext } from '@core/contracts/ports';
import { localSetupAdapter } from '@modules/institution-setup/infrastructure/local-setup.adapter';

export function useInstitutionSetup(ctx: ExecutionContext) {
  return {
    listSites: () => localSetupAdapter.listSites(ctx),
    listSpaces: () => localSetupAdapter.listSpaces(ctx),
    listZones: () => localSetupAdapter.listZones(ctx),
    listSpacePriceHistory: (spaceId?: string) => localSetupAdapter.listSpacePriceHistory(ctx, spaceId),
    createSite: localSetupAdapter.createSite.bind(localSetupAdapter, ctx),
    updateSite: localSetupAdapter.updateSite.bind(localSetupAdapter, ctx),
    archiveSite: localSetupAdapter.archiveSite.bind(localSetupAdapter, ctx),
    createZone: localSetupAdapter.createZone.bind(localSetupAdapter, ctx),
    updateZone: localSetupAdapter.updateZone.bind(localSetupAdapter, ctx),
    archiveZone: localSetupAdapter.archiveZone.bind(localSetupAdapter, ctx),
    createSpace: localSetupAdapter.createSpace.bind(localSetupAdapter, ctx),
    updateSpace: localSetupAdapter.updateSpace.bind(localSetupAdapter, ctx),
    archiveSpace: localSetupAdapter.archiveSpace.bind(localSetupAdapter, ctx),
    importSpacesBatch: localSetupAdapter.importSpacesBatch.bind(localSetupAdapter, ctx),
    getBillingRule: () => localSetupAdapter.getBillingRule(ctx),
    saveBillingRule: localSetupAdapter.saveBillingRule.bind(localSetupAdapter, ctx),
    getPayoutConfiguration: () => localSetupAdapter.getPayoutConfiguration(ctx),
    savePayoutConfiguration: localSetupAdapter.savePayoutConfiguration.bind(localSetupAdapter, ctx),
    verifyPayoutConfiguration: localSetupAdapter.verifyPayoutConfiguration.bind(localSetupAdapter, ctx),
    listTeamMembers: () => localSetupAdapter.listTeamMembers(ctx),
    inviteAccountant: localSetupAdapter.inviteAccountant.bind(localSetupAdapter, ctx),
    updateTeamMemberStatus: localSetupAdapter.updateTeamMemberStatus.bind(localSetupAdapter, ctx),
  };
}
