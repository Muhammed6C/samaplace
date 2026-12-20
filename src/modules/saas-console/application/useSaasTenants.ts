import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';
import { localSubscriptionAdminAdapter } from '@modules/saas-console/infrastructure/local-subscription-admin.adapter';
import { localOwnerRegistrationAdapter } from '@modules/saas-console/infrastructure/local-owner-registration.adapter';

const saasTenantOperations = {
  listTenants: () => localTenantAdapter.listTenants(),
  listUsers: (tenantId: string | null) => localTenantAdapter.listUsers(tenantId),
  getTenantById: (tenantId: string) => localTenantAdapter.getTenantById(tenantId),
  updateTenantStatus: localTenantAdapter.updateTenantStatus.bind(localTenantAdapter),
  listSubscriptions: () => localSubscriptionAdminAdapter.listSubscriptions(),
  updateSubscriptionStatus: localSubscriptionAdminAdapter.updateSubscriptionStatus.bind(localSubscriptionAdminAdapter),
  changeSubscriptionPlan: localSubscriptionAdminAdapter.changeSubscriptionPlan.bind(localSubscriptionAdminAdapter),
  listPlans: localSubscriptionAdminAdapter.listPlans.bind(localSubscriptionAdminAdapter),
  savePlan: localSubscriptionAdminAdapter.savePlan.bind(localSubscriptionAdminAdapter),
  getTrialPolicy: () => localSubscriptionAdminAdapter.getTrialPolicy(),
  saveTrialPolicy: localSubscriptionAdminAdapter.saveTrialPolicy.bind(localSubscriptionAdminAdapter),
  registerOwner: localOwnerRegistrationAdapter.registerOwner.bind(localOwnerRegistrationAdapter),
  createTenant: localTenantAdapter.createTenant.bind(localTenantAdapter),
  updateModules: localTenantAdapter.updateTenantModules.bind(localTenantAdapter),
};

export function useSaasTenants() {
  return saasTenantOperations;
}
