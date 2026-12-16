import type { ModuleManifest } from '@core/contracts/domain-types';

export const arrearsIncidentsManifest: ModuleManifest = {
  code: 'arrears-incidents',
  ownerDev: 'Dev 6',
  routes: [
    {
      path: '/app/:tenant/arrears',
      space: 'backoffice',
      requiredModule: 'arrears-incidents',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      requiredPermission: 'analytics:read',
      offlineCapable: false,
      labelKey: 'arrears-incidents:title',
    },
  ],
};
