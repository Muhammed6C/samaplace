import type { ModuleManifest } from '@core/contracts/domain-types';

export const institutionSetupManifest: ModuleManifest = {
  code: 'institution-setup',
  ownerDev: 'Dev 2',
  routes: [
    {
      path: '/app/:tenant/setup',
      space: 'backoffice',
      requiredModule: 'institution-setup',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      requiredPermission: 'setup:read',
      offlineCapable: false,
      labelKey: 'institution-setup:title',
    },
    {
      path: '/app/:tenant/properties',
      space: 'backoffice',
      requiredModule: 'institution-setup',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      requiredPermission: 'setup:read',
      offlineCapable: false,
      labelKey: 'institution-setup:title',
    },
    {
      path: '/app/:tenant/setup/import',
      space: 'backoffice',
      requiredModule: 'institution-setup',
      allowedRoles: ['INSTITUTION_ADMIN'],
      requiredPermission: 'setup:write',
      offlineCapable: false,
      labelKey: 'institution-setup:title',
    },
    {
      path: '/app/:tenant/settings/rent',
      space: 'backoffice',
      requiredModule: 'institution-setup',
      allowedRoles: ['INSTITUTION_ADMIN'],
      requiredPermission: 'setup:write',
      offlineCapable: false,
      labelKey: 'institution-setup:title',
    },
    {
      path: '/app/:tenant/settings/payouts',
      space: 'backoffice',
      requiredModule: 'institution-setup',
      allowedRoles: ['INSTITUTION_ADMIN'],
      requiredPermission: 'setup:write',
      offlineCapable: false,
      labelKey: 'institution-setup:title',
    },
  ],
};
