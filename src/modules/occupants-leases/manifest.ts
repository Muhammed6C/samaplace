import type { ModuleManifest } from '@core/contracts/domain-types';

export const occupantsLeasesManifest: ModuleManifest = {
  code: 'occupants-leases',
  ownerDev: 'Dev 3',
  routes: [
    {
      path: '/app/:tenant/occupants',
      space: 'backoffice',
      requiredModule: 'occupants-leases',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      requiredPermission: 'leases:read',
      offlineCapable: false,
      labelKey: 'occupants-leases:title',
    },
    {
      path: '/portal/balance',
      space: 'portal',
      requiredModule: 'occupants-leases',
      allowedRoles: ['OCCUPANT'],
      requiredPermission: 'leases:read',
      offlineCapable: true,
      labelKey: 'occupants-leases:navMyRent',
    },
    {
      path: '/portal/spaces',
      space: 'portal',
      requiredModule: 'occupants-leases',
      allowedRoles: ['OCCUPANT'],
      requiredPermission: 'leases:read',
      offlineCapable: true,
      labelKey: 'occupants-leases:pageSpacesTitle',
    },
    {
      path: '/portal/incidents',
      space: 'portal',
      requiredModule: 'occupants-leases',
      allowedRoles: ['OCCUPANT'],
      requiredPermission: 'leases:read',
      offlineCapable: true,
      labelKey: 'occupants-leases:pageIncidentsTitle',
    },
    {
      path: '/portal/claims',
      space: 'portal',
      requiredModule: 'occupants-leases',
      allowedRoles: ['OCCUPANT'],
      requiredPermission: 'leases:read',
      offlineCapable: false,
      labelKey: 'occupants-leases:pageClaimsTitle',
    },
  ],
};
