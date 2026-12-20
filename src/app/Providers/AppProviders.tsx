import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initCoreI18n, registerModuleTranslations } from '@core/i18n';
import { ensureSeedsLoaded } from '@core/persistence/seed-loader';
import { useAuthStore } from '@modules/auth/application/useAuthStore';
import { authFr, authWo } from '@modules/auth/i18n/dictionaries';
import { saasFr, saasWo } from '@modules/saas-console/i18n/dictionaries';
import { setupFr, setupWo } from '@modules/institution-setup/i18n/dictionaries';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { paymentsFr, paymentsWo } from '@modules/payments-receipts/i18n/dictionaries';
import { fieldFr, fieldWo } from '@modules/field-agent/i18n/dictionaries';
import { arrearsFr, arrearsWo } from '@modules/arrears-incidents/i18n/dictionaries';
import { analyticsFr, analyticsWo } from '@modules/analytics-reconciliation/i18n/dictionaries';
import { listingsFr, listingsWo } from '@modules/public-listings/i18n/dictionaries';
import {
  occupantPortalFr,
  occupantPortalWo,
} from '@modules/occupant-portal/i18n/dictionaries';
import { proprietaireFr, proprietaireWo } from '@modules/proprietaire/i18n/dictionaries';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

initCoreI18n();
registerModuleTranslations('auth', authFr, authWo);
registerModuleTranslations('saas-console', saasFr, saasWo);
registerModuleTranslations('institution-setup', setupFr, setupWo);
registerModuleTranslations('occupants-leases', leasesFr, leasesWo);
registerModuleTranslations('payments-receipts', paymentsFr, paymentsWo);
registerModuleTranslations('field-agent', fieldFr, fieldWo);
registerModuleTranslations('arrears-incidents', arrearsFr, arrearsWo);
registerModuleTranslations('analytics-reconciliation', analyticsFr, analyticsWo);
registerModuleTranslations('public-listings', listingsFr, listingsWo);
registerModuleTranslations('occupant-portal', occupantPortalFr, occupantPortalWo);
registerModuleTranslations('proprietaire', proprietaireFr, proprietaireWo);

export function AppProviders({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void ensureSeedsLoaded()
      .then(() => hydrate())
      .finally(() => setReady(true));
  }, [hydrate]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-encre-douce">
        Initialisation du stockage local SamaPlace…
      </div>
    );
  }

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
