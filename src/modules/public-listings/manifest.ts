import type { ModuleManifest } from '@core/contracts/domain-types';

export const publicListingsManifest: ModuleManifest = {
  code: 'public-listings',
  ownerDev: 'Dev 2',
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
  ],
};
