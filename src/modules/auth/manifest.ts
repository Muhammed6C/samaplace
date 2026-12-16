import type { ModuleManifest } from '@core/contracts/domain-types';

export const authManifest: ModuleManifest = {
  code: 'auth',
  ownerDev: 'Dev 1',
  routes: [
    {
      path: '/login',
      space: 'portal',
      isPublic: true,
      offlineCapable: true,
      labelKey: 'auth:loginTitle',
    },
  ],
};
