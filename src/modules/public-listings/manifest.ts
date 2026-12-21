import type { ModuleManifest } from '@core/contracts/domain-types';

export const publicListingsManifest: ModuleManifest = {
  code: 'public-listings',
  ownerDev: 'Mbaye Babacar Diagne',
  routes: [
    {
      path: '/annonces',
      space: 'public',
      requiredModule: 'public-listings',
      allowedRoles: [],
      isPublic: true,
      labelKey: 'public-listings:title',
    },
    {
      path: '/annonces/:slug',
      space: 'public',
      requiredModule: 'public-listings',
      allowedRoles: [],
      isPublic: true,
      labelKey: 'public-listings:detail',
    },
    {
      path: '/app/:tenant/listings',
      space: 'backoffice',
      requiredModule: 'public-listings',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      labelKey: 'public-listings:management',
    },
    {
      path: '/app/:tenant/listings/new',
      space: 'backoffice',
      requiredModule: 'public-listings',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      labelKey: 'public-listings:create',
    },
    {
      path: '/app/:tenant/listings/:listingId/edit',
      space: 'backoffice',
      requiredModule: 'public-listings',
      allowedRoles: ['INSTITUTION_ADMIN', 'DECIDER', 'SAMAPLACE_ADMIN'],
      labelKey: 'public-listings:edit',
    },
  ],
};
