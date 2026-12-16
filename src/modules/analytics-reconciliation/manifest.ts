import type { ModuleManifest } from '@core/contracts/domain-types';

export const analyticsReconciliationManifest: ModuleManifest = {
  code: 'analytics-reconciliation',
  ownerDev: 'Dev 6',
  routes: [
    {
      path: '/app/:tenant/dashboard',
      space: 'backoffice',
      requiredModule: 'analytics-reconciliation',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      requiredPermission: 'analytics:read',
      offlineCapable: false,
      labelKey: 'analytics-reconciliation:title',
    },
  ],
};
