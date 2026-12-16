import { useEffect, useState } from 'react';
import type { Tenant } from '@core/contracts/domain-types';
import { useSaasTenants } from '@modules/saas-console/application/useSaasTenants';

export function SaasConsolePage() {
  const { listTenants } = useSaasTenants();
  const [tenants, setTenants] = useState<Tenant[]>([]);

  useEffect(() => {
    void listTenants().then(setTenants);
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Console SaaS SamaPlace — Tenants &amp; Licences</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {tenants.map((t) => (
          <div key={t.id} className="rounded-lg border bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t.name}</h2>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">{t.plan}</span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Quota biens: {t.maxSpacesQuota} • Agents: {t.maxAgentsQuota} • Modules: {t.enabledModules.length}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
