import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ExecutionContext } from '@core/contracts/ports';
import { useOccupantsLeases } from '@modules/occupants-leases/application/useOccupantsLeases';
import {
  getActiveJoinedSpaceId,
  listJoinedSpaces,
  type JoinedSpace,
} from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { OccupantIncidentPanel } from '@modules/occupants-leases/ui/OccupantIncidentPanel';
import { Badge, Button, Card, EmptyState, Icon, TopBar } from '@shared/design-system';

export function OccupantIncidentsPage({ ctx }: { ctx: ExecutionContext }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [joinedSpaces] = useState<JoinedSpace[]>(() => listJoinedSpaces(ctx.actorUserId));
  const [activeSpaceId] = useState<string | null>(() => getActiveJoinedSpaceId(ctx.actorUserId));
  const effectiveTenantId = activeSpaceId ?? ctx.tenantId;

  const effectiveCtx = useMemo(
    () => ({ ...ctx, tenantId: effectiveTenantId }),
    [ctx, effectiveTenantId],
  );
  const { listLeases } = useOccupantsLeases(effectiveCtx);
  const [spaceId, setSpaceId] = useState<string>(effectiveTenantId ?? '');

  useEffect(() => {
    let active = true;
    setSpaceId(effectiveTenantId ?? '');
    if (!effectiveTenantId) return;

    void listLeases().then((leases) => {
      if (!active) return;
      const firstLease = leases[0];
      if (firstLease) {
        setSpaceId(firstLease.spaceId);
      }
    });

    return () => {
      active = false;
    };
  }, [effectiveTenantId]);

  const activeSpace = useMemo(
    () => joinedSpaces.find((s) => s.tenantId === effectiveTenantId) ?? null,
    [joinedSpaces, effectiveTenantId],
  );

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4">
      <TopBar
        titre={t.pageIncidentsTitle}
        onRetour={() => navigate('/portal/balance')}
      />

      {!effectiveTenantId ? (
        <div className="space-y-4">
          <EmptyState
            icone="marche"
            titre={t.incidentNoSpaceTitle}
            texte={t.incidentNoSpaceDescription}
          />
          <Button
            variante="secondaire"
            icone="marche"
            onClick={() => navigate('/portal/spaces')}
          >
            {t.manageSpacesAction}
          </Button>
        </div>
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Icon nom="marche" className="h-5 w-5 shrink-0 text-primaire" />
                <span className="text-[17px] font-bold text-encre">
                  {activeSpace ? activeSpace.spaceLabel : t.pageSpacesTitle}
                </span>
                {activeSpace && <Badge statut="paye">{t.spaceActiveLabel}</Badge>}
              </div>
              {activeSpace && (
                <p className="text-[16px] text-encre-douce">
                  {activeSpace.city} · {activeSpace.ownerName}
                </p>
              )}
            </div>
            <Button
              variante="secondaire"
              taille="compact"
              icone="marche"
              onClick={() => navigate('/portal/spaces')}
            >
              {t.manageSpacesAction}
            </Button>
          </Card>

          <OccupantIncidentPanel ctx={effectiveCtx} spaceId={spaceId} />
        </>
      )}
    </div>
  );
}
