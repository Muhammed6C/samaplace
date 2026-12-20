import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ExecutionContext } from '@core/contracts/ports';
import {
  getActiveJoinedSpaceId,
  listJoinedSpaces,
  setActiveJoinedSpaceId,
  type JoinedSpace,
} from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { JoinSpaceForm } from '@modules/occupants-leases/ui/JoinSpaceForm';
import { SpaceSwitcher } from '@modules/occupants-leases/ui/SpaceSwitcher';
import { Button, TopBar } from '@shared/design-system';

export function OccupantSpacesPage({ ctx }: { ctx: ExecutionContext }) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  const [joinedSpaces, setJoinedSpaces] = useState<JoinedSpace[]>(() =>
    listJoinedSpaces(ctx.actorUserId),
  );
  const [activeSpaceId, setActiveSpaceId] = useState<string | null>(() =>
    getActiveJoinedSpaceId(ctx.actorUserId),
  );
  const [showJoinForm, setShowJoinForm] = useState(() => listJoinedSpaces(ctx.actorUserId).length === 0);

  function handleSelectSpace(tenantId: string) {
    setActiveJoinedSpaceId(ctx.actorUserId, tenantId);
    setActiveSpaceId(tenantId);
  }

  function handleSpaceJoined(space: JoinedSpace) {
    setJoinedSpaces(listJoinedSpaces(ctx.actorUserId));
    setActiveJoinedSpaceId(ctx.actorUserId, space.tenantId);
    setActiveSpaceId(space.tenantId);
    setShowJoinForm(false);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4">
      <TopBar
        titre={t.pageSpacesTitle}
        onRetour={() => navigate('/portal/balance')}
      />

      <SpaceSwitcher
        spaces={joinedSpaces}
        activeTenantId={activeSpaceId}
        onSelectSpace={handleSelectSpace}
        onAddSpace={() => setShowJoinForm((prev) => !prev)}
      />

      {(joinedSpaces.length === 0 || showJoinForm) && (
        <JoinSpaceForm actorUserId={ctx.actorUserId} onJoined={handleSpaceJoined} />
      )}

      {joinedSpaces.length > 0 && (
        <Button
          variante="secondaire"
          icone="accueil"
          onClick={() => navigate('/portal/balance')}
        >
          {t.viewMyRentAction}
        </Button>
      )}
    </div>
  );
}
