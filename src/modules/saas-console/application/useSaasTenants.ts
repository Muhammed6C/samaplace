import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';
import { localSubscriptionAdminAdapter } from '@modules/saas-console/infrastructure/local-subscription-admin.adapter';
import { localOwnerRegistrationAdapter } from '@modules/saas-console/infrastructure/local-owner-registration.adapter';
import { localPromotionAdminAdapter } from '@modules/saas-console/infrastructure/local-promotion-admin.adapter';
import { localPaymentAdminAdapter } from '@modules/saas-console/infrastructure/local-payment-admin.adapter';
import { localPlatformAccountAdapter } from '@modules/saas-console/infrastructure/local-platform-account.adapter';
import { localAccessControlAdapter } from '@modules/saas-console/infrastructure/local-access-control.adapter';
import { localPlatformSettingsAdapter } from '@modules/saas-console/infrastructure/local-platform-settings.adapter';
import { localPlatformAuditAdapter } from '@modules/saas-console/infrastructure/local-platform-audit.adapter';
import { localPlatformAnalyticsAdapter } from '@modules/saas-console/infrastructure/local-analytics.adapter';

const saasTenantOperations = {
  getDashboardSummary: localPlatformAnalyticsAdapter.getDashboardSummary.bind(localPlatformAnalyticsAdapter),
  getRevenueSeries: localPlatformAnalyticsAdapter.getRevenueSeries.bind(localPlatformAnalyticsAdapter),
  getActivitySeries: localPlatformAnalyticsAdapter.getActivitySeries.bind(localPlatformAnalyticsAdapter),
  getPlanPopularity: localPlatformAnalyticsAdapter.getPlanPopularity.bind(localPlatformAnalyticsAdapter),
  listTenants: () => localTenantAdapter.listTenants(),
  listUsers: (tenantId: string | null) => localTenantAdapter.listUsers(tenantId),
  getTenantById: (tenantId: string) => localTenantAdapter.getTenantById(tenantId),
  updateTenantStatus: localTenantAdapter.updateTenantStatus.bind(localTenantAdapter),
  listSubscriptions: () => localSubscriptionAdminAdapter.listSubscriptions(),
  updateSubscriptionStatus: localSubscriptionAdminAdapter.updateSubscriptionStatus.bind(localSubscriptionAdminAdapter),
  changeSubscriptionPlan: localSubscriptionAdminAdapter.changeSubscriptionPlan.bind(localSubscriptionAdminAdapter),
  listPlans: localSubscriptionAdminAdapter.listPlans.bind(localSubscriptionAdminAdapter),
  savePlan: localSubscriptionAdminAdapter.savePlan.bind(localSubscriptionAdminAdapter),
  getTrialPolicy: () => localSubscriptionAdminAdapter.getTrialPolicy(),
  saveTrialPolicy: localSubscriptionAdminAdapter.saveTrialPolicy.bind(localSubscriptionAdminAdapter),
  registerOwner: localOwnerRegistrationAdapter.registerOwner.bind(localOwnerRegistrationAdapter),
  createTenant: localTenantAdapter.createTenant.bind(localTenantAdapter),
  updateModules: localTenantAdapter.updateTenantModules.bind(localTenantAdapter),
  listPromotions: () => localPromotionAdminAdapter.listPromotions(),
  getPromotion: (id: string) => localPromotionAdminAdapter.getPromotion(id),
  savePromotion: localPromotionAdminAdapter.savePromotion.bind(localPromotionAdminAdapter),
  listPromoCodes: () => localPromotionAdminAdapter.listPromoCodes(),
  savePromoCode: localPromotionAdminAdapter.savePromoCode.bind(localPromotionAdminAdapter),
  listPlatformPayments: localPaymentAdminAdapter.listPlatformPayments.bind(localPaymentAdminAdapter),
  getPlatformPayment: localPaymentAdminAdapter.getPlatformPayment.bind(localPaymentAdminAdapter),
  getPaymentSettings: localPaymentAdminAdapter.getPaymentSettings.bind(localPaymentAdminAdapter),
  savePaymentSettings: localPaymentAdminAdapter.savePaymentSettings.bind(localPaymentAdminAdapter),
  listPlatformAccounts: localPlatformAccountAdapter.listPlatformAccounts.bind(localPlatformAccountAdapter),
  getPlatformAccount: localPlatformAccountAdapter.getPlatformAccount.bind(localPlatformAccountAdapter),
  invitePlatformAccount: localPlatformAccountAdapter.invitePlatformAccount.bind(localPlatformAccountAdapter),
  updatePlatformAccountStatus: localPlatformAccountAdapter.updatePlatformAccountStatus.bind(localPlatformAccountAdapter),
  createUserInvitation: localPlatformAccountAdapter.createUserInvitation.bind(localPlatformAccountAdapter),
  updateUserRole: localPlatformAccountAdapter.updateUserRole.bind(localPlatformAccountAdapter),
  verifyUserInvitation: localPlatformAccountAdapter.verifyUserInvitation.bind(localPlatformAccountAdapter),
  linkOccupantAccount: localPlatformAccountAdapter.linkOccupantAccount.bind(localPlatformAccountAdapter),
  listPlatformRoles: localAccessControlAdapter.listPlatformRoles.bind(localAccessControlAdapter),
  listPlatformPermissions: localAccessControlAdapter.listPlatformPermissions.bind(localAccessControlAdapter),
  savePlatformRole: localAccessControlAdapter.savePlatformRole.bind(localAccessControlAdapter),
  updatePlatformRoleStatus: localAccessControlAdapter.updatePlatformRoleStatus.bind(localAccessControlAdapter),
  assignPlatformRoles: localAccessControlAdapter.assignPlatformRoles.bind(localAccessControlAdapter),
  listPlatformSettings: localPlatformSettingsAdapter.listPlatformSettings.bind(localPlatformSettingsAdapter),
  savePlatformSetting: localPlatformSettingsAdapter.savePlatformSetting.bind(localPlatformSettingsAdapter),
  listPlatformAuditEvents: localPlatformAuditAdapter.listPlatformAuditEvents.bind(localPlatformAuditAdapter),
  appendPlatformAuditEvent: localPlatformAuditAdapter.appendPlatformAuditEvent.bind(localPlatformAuditAdapter),
};

export function useSaasTenants() {
  return saasTenantOperations;
}
