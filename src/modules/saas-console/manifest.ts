import type { ModuleManifest } from '@core/contracts/domain-types';

export const saasConsoleManifest: ModuleManifest = {
  code: 'saas-console',
  ownerDev: 'Dev 2',
  routes: [
    {
      path: '/saas/tenants',
      space: 'saas',
      requiredModule: 'saas-console',
      allowedRoles: ['SAMAPLACE_ADMIN'],
      requiredPermission: 'tenant:manage',
      offlineCapable: false,
      labelKey: 'saas-console:title',
    },
    {
      path: '/saas/plans',
      space: 'saas',
      requiredModule: 'saas-console',
      allowedRoles: ['SAMAPLACE_ADMIN'],
      requiredPermission: 'tenant:manage',
      offlineCapable: false,
      labelKey: 'saas-console:title',
    },
    {
      path: '/saas/settings/trial',
      space: 'saas',
      requiredModule: 'saas-console',
      allowedRoles: ['SAMAPLACE_ADMIN'],
      requiredPermission: 'tenant:manage',
      offlineCapable: false,
      labelKey: 'saas-console:title',
    },
  ],
};
