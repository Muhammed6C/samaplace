import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';

export function useSaasTenants() {
  return {
    listTenants: () => localTenantAdapter.listTenants(),
    createTenant: localTenantAdapter.createTenant.bind(localTenantAdapter),
    updateModules: localTenantAdapter.updateTenantModules.bind(localTenantAdapter),
  };
}
