import type {
  AuditPort,
  AuthPort,
  FieldAgentPort,
  IncidentPort,
  OccupantLeasePort,
  PaymentPort,
  ListingManagementPort,
  PublicListingPort,
  SetupPort,
  TenantPort,
} from '@core/contracts/ports';
import { auditService } from '@core/audit';
import { localAuthAdapter } from '@modules/auth/infrastructure/local-auth.adapter';
import { localTenantAdapter } from '@modules/saas-console/infrastructure/local-tenant.adapter';
import { localSetupAdapter } from '@modules/institution-setup/infrastructure/local-setup.adapter';
import { localOccupantLeaseAdapter } from '@modules/occupants-leases/infrastructure/local-occupant-lease.adapter';
import { localPaymentAdapter } from '@modules/payments-receipts/infrastructure/local-payment.adapter';
import { localFieldAgentAdapter } from '@modules/field-agent/infrastructure/local-field-agent.adapter';
import { localIncidentAdapter } from '@modules/arrears-incidents/infrastructure/local-incident.adapter';
import { localPublicListingAdapter } from '@modules/public-listings/infrastructure/local-public-listing.adapter';
import { localListingManagementAdapter } from '@modules/public-listings/infrastructure/local-listing-management.adapter';

export interface AppPortsContainer {
  auth: AuthPort;
  tenants: TenantPort;
  setup: SetupPort;
  occupantsLeases: OccupantLeasePort;
  payments: PaymentPort;
  listings: ListingManagementPort;
  publicListings: PublicListingPort;
  fieldAgent: FieldAgentPort;
  incidents: IncidentPort;
  audit: AuditPort;
}

/**
 * Conteneur d'Injection de Dépendances (Lot L1 = Adaptateurs Locaux).
 * Pour migrer vers le Backend en Lot L2, il suffit de substituer ces adaptateurs par des HttpRestAdapters.
 */
export const appPorts: AppPortsContainer = {
  auth: localAuthAdapter,
  tenants: localTenantAdapter,
  setup: localSetupAdapter,
  occupantsLeases: localOccupantLeaseAdapter,
  payments: localPaymentAdapter,
  listings: localListingManagementAdapter,
  publicListings: localPublicListingAdapter,
  fieldAgent: localFieldAgentAdapter,
  incidents: localIncidentAdapter,
  audit: auditService,
};
