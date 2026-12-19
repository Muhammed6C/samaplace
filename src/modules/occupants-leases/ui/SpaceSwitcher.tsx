import { useTranslation } from 'react-i18next';
import type { JoinedSpace } from '@modules/occupants-leases/infrastructure/local-space-invite.adapter';
import { leasesFr, leasesWo } from '@modules/occupants-leases/i18n/dictionaries';
import { Badge, Button, Card, Icon } from '@shared/design-system';

export interface SpaceSwitcherProps {
  spaces: JoinedSpace[];
  activeTenantId: string | null;
  onSelectSpace: (tenantId: string) => void;
  onAddSpace: () => void;
}

export function SpaceSwitcher({
  spaces,
  activeTenantId,
  onSelectSpace,
  onAddSpace,
}: SpaceSwitcherProps) {
  const { i18n } = useTranslation();
  const t = i18n.language === 'wo' ? leasesWo : leasesFr;

  if (spaces.length === 0) {
    return null;
  }

  if (spaces.length === 1) {
    const single = spaces[0];
    if (!single) return null;
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Icon nom="biens" className="h-5 w-5 shrink-0 text-primaire" />
            <span className="text-[17px] font-bold text-encre">{single.spaceLabel}</span>
            <Badge statut="paye">{t.spaceActiveLabel}</Badge>
          </div>
          <p className="text-[16px] text-encre-douce">
            {single.city} · {single.ownerName}
          </p>
        </div>
        <Button
          variante="secondaire"
          taille="compact"
          icone="plus"
          onClick={onAddSpace}
        >
          {t.addSpaceAction}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[19px] leading-[26px] font-bold text-primaire">
          <Icon nom="biens" className="h-5 w-5 shrink-0" />
          <span>{t.spaceSwitcherTitle}</span>
        </h2>
        <Button
          variante="secondaire"
          taille="compact"
          icone="plus"
          onClick={onAddSpace}
        >
          {t.addSpaceAction}
        </Button>
      </div>

      <p className="text-[16px] text-encre-douce">{t.spaceSwitcherChange}</p>

      <div className="space-y-2">
        {spaces.map((space) => {
          const isActive = space.tenantId === activeTenantId;
          return (
            <button
              key={space.tenantId}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectSpace(space.tenantId)}
              className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[16px] border-2 px-4 py-3 text-left transition-colors ${
                isActive
                  ? 'border-primaire bg-accent-doux text-primaire'
                  : 'border-bordure bg-carte text-encre hover:border-bordure-champ'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon
                  nom={isActive ? 'coche' : 'biens'}
                  className="h-5 w-5 shrink-0 text-primaire"
                />
                <span className="min-w-0">
                  <span className="block text-[17px] font-bold">{space.spaceLabel}</span>
                  <span className="block text-[16px] text-encre-douce">
                    {space.city} · {space.ownerName}
                  </span>
                </span>
              </span>
              {isActive && <Badge statut="paye">{t.spaceActiveLabel}</Badge>}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
