import type { Tenant } from '@core/contracts/domain-types';

export function validateTenantQuotas(tenant: Pick<Tenant, 'maxSpacesQuota' | 'maxAgentsQuota'>): boolean {
  return tenant.maxSpacesQuota > 0 && tenant.maxAgentsQuota >= 0;
}
