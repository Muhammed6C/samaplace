import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Building2, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import type { Site, Space, SpacePriceHistoryEntry, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { formatFcfa } from '@core/domain-engines/fcfa-money';
import { Button, Card, ConfirmDialog, Field, Message, SelectField } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';

type PropertyData = { sites: Site[]; zones: Zone[]; spaces: Space[]; priceHistory: SpacePriceHistoryEntry[] };
type StatusFilter = 'ALL' | Space['occupancyStatus'];
type EditorKind = 'site' | 'zone' | 'space';
type EditorForm = {
  kind: EditorKind;
  id?: string;
  name: string;
  city: string;
  siteId: string;
  zoneId: string;
  code: string;
  category: string;
  monthlyRentFcfa: string;
  occupancyStatus: Space['occupancyStatus'];
};
type ArchiveTarget = { kind: EditorKind; id: string; label: string };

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

function formatDate(value: string) {
  return new Intl.DateTimeFormat('fr-SN', { dateStyle: 'medium' }).format(new Date(value));
}

export function InstitutionSetupPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const setup = useInstitutionSetup(ctx);
  const [data, setData] = useState<PropertyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [editor, setEditor] = useState<EditorForm | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null);

  async function refresh() {
    const [sites, zones, spaces, priceHistory] = await Promise.all([
      setup.listSites(), setup.listZones(), setup.listSpaces(), setup.listSpacePriceHistory(),
    ]);
    setData({ sites, zones, spaces, priceHistory });
  }

  useEffect(() => {
    let active = true;
    void refresh()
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

  function openEditor(kind: EditorKind, value?: Site | Zone | Space, parentId = '') {
    setError(null);
    setNotice(null);
    const base: EditorForm = {
      kind,
      name: '', city: '', siteId: '', zoneId: '', code: '', category: '', monthlyRentFcfa: '0',
      occupancyStatus: 'AVAILABLE',
    };
    if (kind === 'site' && value) {
      const site = value as Site;
      setEditor({ ...base, id: site.id, name: site.name, city: site.city });
      return;
    }
    if (kind === 'zone') {
      const zone = value as Zone | undefined;
      setEditor({ ...base, id: zone?.id, siteId: zone?.siteId ?? parentId, name: zone?.name ?? '' });
      return;
    }
    if (kind === 'space') {
      const space = value as Space | undefined;
      setEditor({
        ...base,
        id: space?.id,
        zoneId: space?.zoneId ?? parentId,
        code: space?.code ?? '',
        category: space?.category ?? '',
        monthlyRentFcfa: String(space?.monthlyRentFcfa ?? 0),
        occupancyStatus: space?.occupancyStatus ?? 'AVAILABLE',
      });
      return;
    }
    setEditor(base);
  }

  async function saveEditor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editor.kind === 'site') {
        const input = { name: editor.name, city: editor.city };
        if (editor.id) await setup.updateSite(editor.id, input);
        else await setup.createSite(input);
      } else if (editor.kind === 'zone') {
        const input = { siteId: editor.siteId, name: editor.name };
        if (editor.id) await setup.updateZone(editor.id, input);
        else await setup.createZone(input);
      } else {
        const input = {
          zoneId: editor.zoneId,
          code: editor.code,
          category: editor.category,
          monthlyRentFcfa: Number(editor.monthlyRentFcfa),
          occupancyStatus: editor.occupancyStatus,
        };
        if (editor.id) await setup.updateSpace(editor.id, input);
        else await setup.createSpace(input);
      }
      await refresh();
      setEditor(null);
      setNotice('Les modifications ont été enregistrées.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Les modifications n’ont pas pu être enregistrées.');
    } finally {
      setIsSaving(false);
    }
  }

  async function archiveCurrent() {
    if (!archiveTarget) return;
    setError(null);
    setIsSaving(true);
    try {
      if (archiveTarget.kind === 'site') await setup.archiveSite(archiveTarget.id);
      else if (archiveTarget.kind === 'zone') await setup.archiveZone(archiveTarget.id);
      else await setup.archiveSpace(archiveTarget.id);
      await refresh();
      setNotice(`${archiveTarget.label} a été archivé.`);
      setArchiveTarget(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Cet élément n’a pas pu être archivé.');
      setArchiveTarget(null);
    } finally {
      setIsSaving(false);
    }
  }

  const summaryCards: Array<{ label: string; count: number }> = [
    { label: 'Sites', count: counts.sites },
    { label: 'Zones', count: counts.zones },
    { label: 'Locaux', count: counts.spaces },
    { label: 'Disponibles', count: counts.available },
    { label: 'Occupés', count: counts.occupied },
    { label: 'En travaux', count: counts.maintenance },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-encre">Mes biens</h1>
          <p className="mt-1 text-sm text-encre-douce">Organisez vos locaux en sites, zones et emplacements.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/app/${tenant}/setup/import`} className="inline-flex min-h-12 items-center rounded-bouton border border-bordure-champ px-4 text-sm font-semibold text-primaire no-underline hover:bg-accent-doux">Importer des locaux</Link>
          <Button taille="compact" icone="plus" onClick={() => openEditor('site')}>Créer un site</Button>
        </div>
      </header>

      {error && <Message ton="erreur" titre="Une action a échoué">{error}</Message>}
      {notice && <Message ton="succes" titre="C’est enregistré">{notice}</Message>}

      <section aria-label="Résumé des biens" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map(({ label, count }) => (
          <Card key={label} className="p-3 sm:p-4">
            <p className="text-xs text-encre-douce">{label}</p>
            <p className="mt-1 text-2xl font-bold text-encre">{count}</p>
          </Card>
        ))}
      </section>

      {editor && (
        <Card as="section" className="space-y-4 p-4 sm:p-6" aria-labelledby="property-editor-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="property-editor-title" className="font-bold text-encre">
                {editor.id ? 'Modifier' : 'Créer'} {editor.kind === 'site' ? 'un site' : editor.kind === 'zone' ? 'une zone' : 'un local'}
              </h2>
              <p className="mt-1 text-sm text-encre-douce">Les champs marqués obligatoires doivent être renseignés.</p>
            </div>
            <Button variante="discret" taille="compact" onClick={() => setEditor(null)}>Fermer</Button>
          </div>
          <form onSubmit={(event) => void saveEditor(event)} className="grid gap-4 md:grid-cols-2">
            {editor.kind === 'site' && (
              <>
                <Field libelle="Nom du site" required maxLength={100} value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} />
                <Field libelle="Ville" required maxLength={80} value={editor.city} onChange={(event) => setEditor({ ...editor, city: event.target.value })} />
              </>
            )}
            {editor.kind === 'zone' && (
              <>
                <SelectField libelle="Site" value={editor.siteId} onChange={(event) => setEditor({ ...editor, siteId: event.target.value })} options={data?.sites.map((site) => ({ valeur: site.id, libelle: site.name })) ?? []} />
                <Field libelle="Nom de la zone" required maxLength={100} value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} />
              </>
            )}
            {editor.kind === 'space' && (
              <>
                <SelectField libelle="Zone" value={editor.zoneId} onChange={(event) => setEditor({ ...editor, zoneId: event.target.value })} options={data?.zones.map((zone) => ({ valeur: zone.id, libelle: `${data.sites.find((site) => site.id === zone.siteId)?.name ?? 'Site'} · ${zone.name}` })) ?? []} />
                <Field libelle="Référence du local" required maxLength={40} value={editor.code} onChange={(event) => setEditor({ ...editor, code: event.target.value })} />
                <Field libelle="Type de local" required maxLength={80} value={editor.category} onChange={(event) => setEditor({ ...editor, category: event.target.value })} />
                <Field libelle="Loyer mensuel de référence (FCFA)" type="number" min="0" step="1" required value={editor.monthlyRentFcfa} onChange={(event) => setEditor({ ...editor, monthlyRentFcfa: event.target.value })} />
                <SelectField libelle="Statut" value={editor.occupancyStatus} onChange={(event) => setEditor({ ...editor, occupancyStatus: event.target.value as Space['occupancyStatus'] })} options={[
                  { valeur: 'AVAILABLE', libelle: 'Disponible' },
                  { valeur: 'OCCUPIED', libelle: 'Occupé' },
                  { valeur: 'MAINTENANCE', libelle: 'En travaux' },
                ]} />
              </>
            )}
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <Button type="submit" chargement={isSaving} texteChargement="Enregistrement…">Enregistrer</Button>
              <Button type="button" variante="secondaire" onClick={() => setEditor(null)}>Annuler</Button>
            </div>
          </form>
        </Card>
      )}

      <Card as="section" className="grid gap-4 p-4 md:grid-cols-[minmax(15rem,1fr)_minmax(12rem,0.6fr)_minmax(12rem,0.6fr)]">
        <Field libelle="Rechercher un local, une zone ou un site" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex. A-101, Sandaga…" />
        <SelectField libelle="Site" value={siteFilter} onChange={(event) => setSiteFilter(event.target.value)} options={[
          { valeur: 'ALL', libelle: 'Tous les sites' },
          ...(data?.sites.map((site) => ({ valeur: site.id, libelle: site.name })) ?? []),
        ]} />
        <SelectField libelle="Statut des locaux" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)} options={[
          { valeur: 'ALL', libelle: 'Tous les statuts' },
          { valeur: 'AVAILABLE', libelle: 'Disponibles' },
          { valeur: 'OCCUPIED', libelle: 'Occupés' },
          { valeur: 'MAINTENANCE', libelle: 'En travaux' },
        ]} />
      </Card>

      {isLoading && <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement des biens…</p></Card>}
      {!isLoading && !error && counts.sites === 0 && (
        <Card className="p-6">
          <h2 className="font-bold text-encre">Aucun bien enregistré</h2>
          <p className="mt-1 text-sm text-encre-douce">Commencez par créer un site, puis ajoutez ses zones et locaux.</p>
          <Button className="mt-4" taille="compact" onClick={() => openEditor('site')}>Créer mon premier site</Button>
        </Card>
      )}
      {!isLoading && !error && counts.sites > 0 && tree.length === 0 && (
        <Card className="p-5"><p className="font-semibold text-encre">Aucun résultat</p><p className="mt-1 text-sm text-encre-douce">Modifiez votre recherche ou vos filtres.</p></Card>
      )}

      {!isLoading && !error && tree.length > 0 && (
        <section aria-label="Arborescence des biens" className="space-y-4">
          {tree.map(({ site, zones }) => (
            <Card as="article" key={site.id} className="overflow-hidden">
              <header className="flex flex-wrap items-center gap-3 border-b border-bordure bg-fond p-4">
                <span className="rounded-xl bg-accent-doux p-2 text-primaire"><Building2 size={20} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-encre">{site.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-encre-douce"><MapPin size={14} aria-hidden="true" />{site.city}</p>
                </div>
                <span className="text-xs text-encre-douce">{zones.length} zone(s)</span>
                <Button taille="compact" variante="secondaire" onClick={() => openEditor('zone', undefined, site.id)}>Ajouter une zone</Button>
                <Button taille="compact" variante="discret" onClick={() => openEditor('site', site)}>Modifier</Button>
                <Button taille="compact" variante="discret" disabled={data?.zones.some((zone) => zone.siteId === site.id) ?? false} onClick={() => setArchiveTarget({ kind: 'site', id: site.id, label: site.name })}>Archiver</Button>
              </header>
              <div className="space-y-4 p-4">
                {zones.map(({ zone, spaces }) => (
                  <section key={zone.id} aria-label={`Zone ${zone.name}`}>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h3 className="mr-auto font-semibold text-encre">{zone.name}</h3>
                      <span className="text-xs text-encre-douce">{spaces.length} local(aux)</span>
                      <Button taille="compact" variante="secondaire" onClick={() => openEditor('space', undefined, zone.id)}>Ajouter un local</Button>
                      <Button taille="compact" variante="discret" onClick={() => openEditor('zone', zone)}>Modifier</Button>
                      <Button taille="compact" variante="discret" disabled={data?.spaces.some((space) => space.zoneId === zone.id) ?? false} onClick={() => setArchiveTarget({ kind: 'zone', id: zone.id, label: zone.name })}>Archiver</Button>
                    </div>
                    {spaces.length === 0 ? (
                      <p className="rounded-lg bg-fond p-3 text-sm text-encre-douce">Aucun local ne correspond aux filtres dans cette zone.</p>
                    ) : (
                      <ul className="divide-y divide-bordure rounded-xl border border-bordure">
                        {spaces.map((space) => {
                          const history = data?.priceHistory.filter((entry) => entry.spaceId === space.id) ?? [];
                          return (
                            <li key={space.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-start sm:justify-between">
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-encre">{space.code} <span className="font-normal text-encre-douce">· {space.category}</span></p>
                                <p className="mt-1 text-sm text-encre-douce">Loyer de référence : {formatFcfa(space.monthlyRentFcfa)}</p>
                                {history.length > 0 && (
                                  <details className="mt-2 text-xs text-encre-douce">
                                    <summary className="min-h-8 cursor-pointer font-semibold">Historique des prix ({history.length})</summary>
                                    <ul className="ml-4 list-disc space-y-1">
                                      {history.map((entry) => <li key={entry.id}>{formatFcfa(entry.monthlyRentFcfa)} · effet le {formatDate(entry.effectiveAt)}</li>)}
                                    </ul>
                                  </details>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${SPACE_STATUS_CLASSES[space.occupancyStatus]}`}>
                                  {SPACE_STATUS_LABELS[space.occupancyStatus]}
                                </span>
                                <Button taille="compact" variante="discret" onClick={() => openEditor('space', space)}>Modifier</Button>
                                <Button taille="compact" variante="discret" disabled={space.occupancyStatus === 'OCCUPIED'} onClick={() => setArchiveTarget({ kind: 'space', id: space.id, label: space.code })}>Archiver</Button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </Card>
          ))}
        </section>
      )}

      <ConfirmDialog
        open={archiveTarget !== null}
        titre="Archiver cet élément ?"
        message={`« ${archiveTarget?.label ?? ''} » sera retiré de la vue active. Les données liées et l’historique sont conservés.`}
        confirmation="Archiver"
        danger
        chargement={isSaving}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => void archiveCurrent()}
      />
    </main>
  );
}
