import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';
import { localSubscriptionAdminAdapter } from '@modules/saas-console/infrastructure/local-subscription-admin.adapter';

const saasTenantOperations = {
  listTenants: () => localTenantAdapter.listTenants(),
  listSubscriptions: () => localSubscriptionAdminAdapter.listSubscriptions(),
  listPlans: localSubscriptionAdminAdapter.listPlans.bind(localSubscriptionAdminAdapter),
  getTrialPolicy: () => localSubscriptionAdminAdapter.getTrialPolicy(),
  saveTrialPolicy: localSubscriptionAdminAdapter.saveTrialPolicy.bind(localSubscriptionAdminAdapter),
  createTenant: localTenantAdapter.createTenant.bind(localTenantAdapter),
  updateModules: localTenantAdapter.updateTenantModules.bind(localTenantAdapter),
};

export function useSaasTenants() {
  return saasTenantOperations;
}
