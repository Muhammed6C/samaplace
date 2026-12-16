import type { ModuleManifest } from '@core/contracts/domain-types';

export const fieldAgentManifest: ModuleManifest = {
  code: 'field-agent',
  ownerDev: 'Dev 5',
  routes: [
    {
      path: '/field/tour',
      space: 'field',
      requiredModule: 'field-agent',
      allowedRoles: ['FIELD_AGENT'],
      requiredPermission: 'field:tour_execute',
      offlineCapable: true,
      labelKey: 'field-agent:title',
    },
  ],
};
