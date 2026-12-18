import { useEffect, useMemo, useState } from 'react';
import { Building2, MapPin } from 'lucide-react';
import type { Site, Space, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Card, Field, Message, SelectField } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

type PropertyData = { sites: Site[]; zones: Zone[]; spaces: Space[] };
type StatusFilter = 'ALL' | Space['occupancyStatus'];

const SPACE_STATUS_LABELS: Record<Space['occupancyStatus'], string> = {
  AVAILABLE: 'Disponible',
  OCCUPIED: 'Occupé',
  MAINTENANCE: 'En travaux',
};

const SPACE_STATUS_CLASSES: Record<Space['occupancyStatus'], string> = {
  AVAILABLE: 'bg-succes-doux text-succes-texte',
  OCCUPIED: 'bg-accent-doux text-primaire',
  MAINTENANCE: 'bg-attente-doux text-attente',
};

export function InstitutionSetupPage({ ctx }: { ctx: ExecutionContext }) {
  const { listSites, listZones, listSpaces } = useInstitutionSetup(ctx);
  const [data, setData] = useState<PropertyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  useEffect(() => {
    let active = true;
    void Promise.all([listSites(), listZones(), listSpaces()])
      .then(([sites, zones, spaces]) => {
        if (active) setData({ sites, zones, spaces });
      })
      .catch(() => {
        if (active) setError('Les biens de cet espace n’ont pas pu être chargés.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const counts = useMemo(() => {
    const spaces = data?.spaces ?? [];
    return {
      sites: data?.sites.length ?? 0,
      zones: data?.zones.length ?? 0,
      spaces: spaces.length,
      available: spaces.filter((space) => space.occupancyStatus === 'AVAILABLE').length,
      occupied: spaces.filter((space) => space.occupancyStatus === 'OCCUPIED').length,
      maintenance: spaces.filter((space) => space.occupancyStatus === 'MAINTENANCE').length,
    };
  }, [data]);

  const tree = useMemo(() => {
    if (!data) return [];
    const search = query.trim().toLocaleLowerCase('fr');
    return data.sites
      .filter((site) => siteFilter === 'ALL' || site.id === siteFilter)
      .map((site) => ({
        site,
        zones: data.zones
          .filter((zone) => zone.siteId === site.id)
          .map((zone) => ({
            zone,
            spaces: data.spaces.filter((space) => {
              if (space.zoneId !== zone.id) return false;
              if (statusFilter !== 'ALL' && space.occupancyStatus !== statusFilter) return false;
              if (!search) return true;
              return `${space.code} ${space.category}`.toLocaleLowerCase('fr').includes(search);
            }),
          }))
          .filter(({ zone, spaces }) => {
            if (search && `${site.name} ${site.city} ${zone.name}`.toLocaleLowerCase('fr').includes(search)) return true;
            return spaces.length > 0;
          }),
      }))
      .filter(({ zones }) => zones.length > 0);
  }, [data, query, siteFilter, statusFilter]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-encre">Mes biens</h1>
        <p className="mt-1 text-sm text-encre-douce">Organisez vos locaux en sites, zones et emplacements.</p>
      </header>

      {error && <Message ton="erreur" titre="Chargement impossible">{error}</Message>}

      <section aria-label="Résumé des biens" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[
          ['Sites', counts.sites],
          ['Zones', counts.zones],
          ['Locaux', counts.spaces],
          ['Disponibles', counts.available],
          ['Occupés', counts.occupied],
          ['En travaux', counts.maintenance],
        ].map(([label, count]) => (
          <Card key={label} className="p-3 sm:p-4">
            <p className="text-xs text-encre-douce">{label}</p>
            <p className="mt-1 text-2xl font-bold text-encre">{count}</p>
          </Card>
        ))}
      </section>

      <Card as="section" className="grid gap-4 p-4 md:grid-cols-[minmax(15rem,1fr)_minmax(12rem,0.6fr)_minmax(12rem,0.6fr)]">
        <Field libelle="Rechercher un local, une zone ou un site" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. A-101, Sandaga…" />
        <SelectField
          libelle="Site"
          value={siteFilter}
          onChange={(event) => setSiteFilter(event.target.value)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les sites' },
            ...(data?.sites.map((site) => ({ valeur: site.id, libelle: site.name })) ?? []),
          ]}
        />
        <SelectField
          libelle="Statut des locaux"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          options={[
            { valeur: 'ALL', libelle: 'Tous les statuts' },
            { valeur: 'AVAILABLE', libelle: 'Disponibles' },
            { valeur: 'OCCUPIED', libelle: 'Occupés' },
            { valeur: 'MAINTENANCE', libelle: 'En travaux' },
          ]}
        />
      </Card>

      {isLoading && <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement des biens…</p></Card>}
      {!isLoading && !error && counts.sites === 0 && (
        <Card className="p-6">
          <h2 className="font-bold text-encre">Aucun bien enregistré</h2>
          <p className="mt-1 text-sm text-encre-douce">Commencez par créer un site, puis ajoutez ses zones et locaux.</p>
        </Card>
      )}
      {!isLoading && !error && counts.sites > 0 && tree.length === 0 && (
        <Card className="p-5"><p className="font-semibold text-encre">Aucun résultat</p><p className="mt-1 text-sm text-encre-douce">Modifiez votre recherche ou vos filtres.</p></Card>
      )}

      {!isLoading && !error && tree.length > 0 && (
        <section aria-label="Arborescence des biens" className="space-y-4">
          {tree.map(({ site, zones }) => (
            <Card as="article" key={site.id} className="overflow-hidden">
              <header className="flex items-center gap-3 border-b border-bordure bg-fond p-4">
                <span className="rounded-xl bg-accent-doux p-2 text-primaire"><Building2 size={20} aria-hidden="true" /></span>
                <div>
                  <h2 className="font-bold text-encre">{site.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-encre-douce"><MapPin size={14} aria-hidden="true" />{site.city}</p>
                </div>
                <span className="ml-auto text-xs text-encre-douce">{zones.length} zone(s)</span>
              </header>
              <div className="space-y-4 p-4">
                {zones.map(({ zone, spaces }) => (
                  <section key={zone.id} aria-label={`Zone ${zone.name}`}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-encre">{zone.name}</h3>
                      <span className="text-xs text-encre-douce">{spaces.length} local(aux)</span>
                    </div>
                    {spaces.length === 0 ? (
                      <p className="rounded-lg bg-fond p-3 text-sm text-encre-douce">Aucun local ne correspond aux filtres dans cette zone.</p>
                    ) : (
                      <ul className="divide-y divide-bordure rounded-xl border border-bordure">
                        {spaces.map((space) => (
                          <li key={space.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold text-encre">{space.code} <span className="font-normal text-encre-douce">· {space.category}</span></p>
                              <p className="mt-1 text-sm text-encre-douce">Loyer de référence : {formatFcfa(space.monthlyRentFcfa)}</p>
                            </div>
                            <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${SPACE_STATUS_CLASSES[space.occupancyStatus]}`}>
                              {SPACE_STATUS_LABELS[space.occupancyStatus]}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </Card>
          ))}
        </section>
      )}
    </main>
  );
}
