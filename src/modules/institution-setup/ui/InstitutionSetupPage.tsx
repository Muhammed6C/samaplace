import { useEffect, useState } from 'react';
import type { Space } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';
import { FcfaBadge } from '@shared/ui-primitives/FcfaBadge';

export function InstitutionSetupPage({ ctx }: { ctx: ExecutionContext }) {
  const { listSpaces } = useInstitutionSetup(ctx);
  const [spaces, setSpaces] = useState<Space[]>([]);

  useEffect(() => {
    void listSpaces().then(setSpaces);
  }, [ctx.tenantId]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Paramétrage Sites, Zones &amp; Emplacements</h1>
      <div className="rounded-lg border bg-white divide-y">
        {spaces.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-3 text-sm">
            <div>
              <span className="font-semibold">{s.code}</span> — {s.category}
            </div>
            <FcfaBadge amount={s.monthlyRentFcfa} />
          </div>
        ))}
      </div>
    </div>
  );
}
