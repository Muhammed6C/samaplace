import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Installment } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { useOccupantsLeases } from '@modules/occupants-leases/application/useOccupantsLeases';
import { getActiveJoinedSpaceId } from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import {
  listClaims,
  type PaymentClaim,
} from '@modules/occupants-leases/infrastructure/local-payment-claim.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { PaymentClaimForm } from '@modules/occupants-leases/ui/PaymentClaimForm';
import { Badge, Card, EmptyState, TopBar } from '@shared/design-system';

function mapClaimBadge(
  status: PaymentClaim['status'],
  t: typeof leasesFr,
): { statut: 'attente' | 'paye' | 'retard'; label: string } {
  if (status === 'VERIFIED') {
    return { statut: 'paye', label: t.claimStatusVerified };
  }
  if (status === 'REJECTED') {
    return { statut: 'retard', label: t.claimStatusRejected };
  }
  return { statut: 'attente', label: t.claimStatusPending };
}

export function OccupantClaimsPage({ ctx }: { ctx: ExecutionContext }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [activeSpaceId] = useState<string | null>(() => getActiveJoinedSpaceId(ctx.actorUserId));
  const effectiveTenantId = activeSpaceId ?? ctx.tenantId;
  const effectiveCtx = useMemo(
    () => ({ ...ctx, tenantId: effectiveTenantId }),
    [ctx, effectiveTenantId],
  );
  const { listInstallments } = useOccupantsLeases(effectiveCtx);

  const [claims, setClaims] = useState<PaymentClaim[]>(() =>
    listClaims(ctx.actorUserId, effectiveTenantId),
  );
  const [targetInstallment, setTargetInstallment] = useState<Installment | null>(null);

  useEffect(() => {
    let active = true;
    setClaims(listClaims(ctx.actorUserId, effectiveTenantId));
    setTargetInstallment(null);

    if (!effectiveTenantId) return;

    void listInstallments().then((installments) => {
      if (!active) return;
      const unpaid = installments.find((i) => i.status !== 'PAID') ?? installments[0] ?? null;
      setTargetInstallment(unpaid);
    });

    return () => {
      active = false;
    };
  }, [effectiveTenantId, ctx.actorUserId]);

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4">
      <TopBar
        titre={t.pageClaimsTitle}
        onRetour={() => navigate('/portal/balance')}
      />

      {effectiveTenantId && targetInstallment && (
        <PaymentClaimForm
          actorUserId={ctx.actorUserId}
          tenantId={effectiveTenantId}
          installmentId={targetInstallment.id}
          onSubmitted={(claim) => setClaims((prev) => [claim, ...prev])}
        />
      )}

      <div className="space-y-3">
        <h2 className="text-[19px] leading-[26px] font-bold text-primaire">
          {t.claimsListTitle}
        </h2>

        {claims.length === 0 ? (
          <EmptyState
            icone="securite"
            titre={t.claimsEmptyTitle}
            texte={t.claimsEmptyDescription}
          />
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => {
              const badge = mapClaimBadge(claim.status, t);
              return (
                <Card key={claim.id} className="space-y-2 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[17px] font-bold tabular-nums text-encre">
                      {claim.transactionRef}
                    </span>
                    <Badge statut={badge.statut}>{badge.label}</Badge>
                  </div>
                  <p className="text-[16px] text-encre-douce">
                    {claim.provider} · {claim.createdAt.slice(0, 10)}
                  </p>
                  {claim.note && (
                    <p className="text-[16px] text-encre">{claim.note}</p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
