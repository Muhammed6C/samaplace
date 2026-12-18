import type { ModuleManifest } from '@core/contracts/domain-types';

export const saasConsoleManifest: ModuleManifest = {
  code: 'saas-console',
  ownerDev: 'Dev 2',
  routes: [
    {
      path: '/saas',
      space: 'saas',
      requiredModule: 'saas-console',
      allowedRoles: ['SAMAPLACE_ADMIN'],
      requiredPermission: 'tenant:manage',
      offlineCapable: false,
      labelKey: 'saas-console:title',
    },
    {
      path: '/register',
      space: 'public',
      isPublic: true,
      requiredModule: 'saas-console',
      labelKey: 'saas-console:title',
    },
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
