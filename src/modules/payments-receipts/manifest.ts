import type { ModuleManifest } from '@core/contracts/domain-types';

export const paymentsReceiptsManifest: ModuleManifest = {
  code: 'payments-receipts',
  ownerDev: 'Dev 4',
  routes: [
    {
      path: '/portal/pay',
      space: 'portal',
      requiredModule: 'payments-receipts',
      allowedRoles: ['OCCUPANT'],
      requiredPermission: 'payments:initiate',
      offlineCapable: false,
      labelKey: 'payments-receipts:title',
    },
  ],
};
