import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Space, Zone } from '@core/contracts/domain-types';
import type { ExecutionContext } from '@core/contracts/ports';
import { Button, Card, Message, SelectField } from '@shared/design-system';
import { useInstitutionSetup } from '@modules/institution-setup/application/useInstitutionSetup';
import { readTabularFile } from '@modules/institution-setup/domain/tabular-file-parser';

type ColumnField = 'code' | 'category' | 'rent' | 'status' | 'zone';
type ColumnMapping = Record<ColumnField, number>;
type PreviewRow = {
  rowNumber: number;
  values: string[];
  space: Omit<Space, 'id' | 'tenant_id'> | null;
  errors: string[];
};

const EMPTY_MAPPING: ColumnMapping = { code: -1, category: -1, rent: -1, status: -1, zone: -1 };
const FIELD_LABELS: Record<ColumnField, string> = {
  code: 'Référence du local',
  category: 'Type de local',
  rent: 'Loyer mensuel',
  status: 'Statut',
  zone: 'Zone',
};

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('fr');
}

function suggestedColumn(headers: string[], field: ColumnField): number {
  const aliases: Record<ColumnField, string[]> = {
    code: ['code', 'reference', 'ref', 'local', 'numero', 'referencedulocal'],
    category: ['categorie', 'type', 'typelocal', 'typedelocal'],
    rent: ['loyer', 'loyermensuel', 'prix', 'montant', 'monthlyrent'],
    status: ['statut', 'status', 'occupation'],
    zone: ['zone', 'nomzone'],
  };
  return headers.findIndex((header) => aliases[field].includes(normalize(header).replace(/[\s_-]/g, '')));
}

function parseRent(value: string): number | null {
  let normalized = value.replace(/[\s\u00a0]/g, '').replace(/(?:FCFA|CFA|F)/gi, '');
  if (/^\d{1,3}(?:,\d{3})+$/.test(normalized)) normalized = normalized.replace(/,/g, '');
  else normalized = normalized.replace(',', '.');
  if (!normalized || !/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isInteger(amount) && amount >= 0 ? amount : null;
}

function parseStatus(value: string): Space['occupancyStatus'] | null {
  const status = normalize(value);
  if (!status || ['disponible', 'available', 'libre'].includes(status)) return 'AVAILABLE';
  if (['occupe', 'occupied', 'loue', 'loué'].includes(status)) return 'OCCUPIED';
  if (['travaux', 'maintenance', 'en travaux'].includes(status)) return 'MAINTENANCE';
  return null;
}

export function SpacesImportPage({ ctx }: { ctx: ExecutionContext }) {
  const { tenant = '' } = useParams();
  const setup = useInstitutionSetup(ctx);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>(EMPTY_MAPPING);
  const [zones, setZones] = useState<Zone[]>([]);
  const [existingSpaces, setExistingSpaces] = useState<Space[]>([]);
  const [defaultZoneId, setDefaultZoneId] = useState('');
  const [ignoredRows, setIgnoredRows] = useState<Set<number>>(new Set());
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isReading, setIsReading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([setup.listZones(), setup.listSpaces()])
      .then(([nextZones, nextSpaces]) => {
        if (!active) return;
        setZones(nextZones);
        setExistingSpaces(nextSpaces);
        setDefaultZoneId(nextZones[0]?.id ?? '');
      })
      .catch(() => {
        if (active) setError('Les zones disponibles n’ont pas pu être chargées.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ctx.tenantId]);

  const previewRows = useMemo<PreviewRow[]>(() => {
    const seen = new Set(existingSpaces.map((space) => normalize(space.code)));
    return rawRows.map((values, index) => {
      const errors: string[] = [];
      const code = values[mapping.code]?.trim() ?? '';
      const category = values[mapping.category]?.trim() ?? '';
      const rentText = mapping.rent >= 0 ? values[mapping.rent] ?? '' : '';
      const rent = parseRent(rentText);
      const statusText = mapping.status >= 0 ? values[mapping.status] ?? '' : '';
      const status = parseStatus(statusText);
      const zoneValue = mapping.zone >= 0 ? values[mapping.zone]?.trim() ?? '' : '';
      const zone = zoneValue
        ? zones.find((item) => normalize(item.name) === normalize(zoneValue) || item.id === zoneValue)
        : zones.find((item) => item.id === defaultZoneId);

      if (!code) errors.push('Référence manquante');
      if (!category) errors.push('Type de local manquant');
      if (mapping.rent < 0 || rent === null) errors.push('Loyer invalide (entier FCFA attendu)');
      if (mapping.zone < 0 && !defaultZoneId) errors.push('Choisissez une zone');
      if (mapping.zone >= 0 && !zone) errors.push(`Zone inconnue : ${zoneValue || 'vide'}`);
      if (mapping.status >= 0 && !status) errors.push(`Statut inconnu : ${statusText}`);
      const normalizedCode = normalize(code);
      if (normalizedCode && seen.has(normalizedCode)) errors.push('Référence en doublon');
      if (normalizedCode) seen.add(normalizedCode);

      return {
        rowNumber: index + 2,
        values,
        errors,
        space: errors.length === 0 && zone && rent !== null
          ? {
              zoneId: zone.id,
              code,
              category,
              monthlyRentFcfa: rent,
              occupancyStatus: status ?? 'AVAILABLE',
            }
          : null,
      };
    });
  }, [defaultZoneId, existingSpaces, mapping, rawRows, zones]);

  const validRows = previewRows.filter((row) => row.space && !ignoredRows.has(row.rowNumber));
  const invalidCount = previewRows.filter((row) => !row.space).length;

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);
    setIsReading(true);
    setHeaders([]);
    setRawRows([]);
    setIgnoredRows(new Set());
    setFileName(file.name);
    try {
      const table = await readTabularFile(file);
      const headerRow = table[0];
      if (!headerRow || table.length < 2) {
        throw new Error('Le fichier doit contenir une ligne d’en-tête et au moins un local.');
      }
      const nextHeaders = headerRow.map((header, index) => header.trim() || `Colonne ${index + 1}`);
      const nextRows = table.slice(1).filter((row) => row.some((cell) => cell.trim()));
      if (nextRows.length === 0) throw new Error('Aucune ligne de local n’a été trouvée dans le fichier.');
      setHeaders(nextHeaders);
      setRawRows(nextRows);
      setMapping({
        code: suggestedColumn(nextHeaders, 'code'),
        category: suggestedColumn(nextHeaders, 'category'),
        rent: suggestedColumn(nextHeaders, 'rent'),
        status: suggestedColumn(nextHeaders, 'status'),
        zone: suggestedColumn(nextHeaders, 'zone'),
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Le fichier n’a pas pu être lu.');
      setFileName('');
    } finally {
      setIsReading(false);
      event.target.value = '';
    }
  }

  async function confirmImport() {
    const spaces = validRows.map((row) => row.space).filter((space): space is Omit<Space, 'id' | 'tenant_id'> => space !== null);
    if (spaces.length === 0) return;
    setIsImporting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await setup.importSpacesBatch(spaces);
      setNotice(`${result.importedCount} local(aux) importé(s). ${invalidCount} ligne(s) invalide(s) ignorée(s).`);
      setRawRows([]);
      setHeaders([]);
      setFileName('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'L’import n’a pas pu être enregistré.');
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <Link to={`/app/${tenant}/properties`} className="text-sm font-semibold text-lien">← Mes biens</Link>
        <h1 className="mt-2 text-2xl font-bold text-encre">Importer des locaux</h1>
        <p className="mt-1 text-sm text-encre-douce">Chargez un fichier CSV ou Excel (.xlsx), vérifiez les colonnes et corrigez les lignes signalées avant de confirmer.</p>
      </header>

      {error && <Message ton="erreur" titre="Import impossible">{error}</Message>}
      {notice && <Message ton="succes" titre="Import terminé">{notice}</Message>}
      {isLoading ? (
        <Card className="p-5" aria-busy="true"><p className="text-sm text-encre-douce">Chargement de vos zones…</p></Card>
      ) : zones.length === 0 ? (
        <Message ton="attente" titre="Créez d’abord une zone">Les locaux importés doivent être associés à une zone active.</Message>
      ) : (
        <>
          <Card as="section" className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
            <label className="flex min-h-16 cursor-pointer flex-col justify-center rounded-xl border-2 border-dashed border-bordure-champ p-4 text-sm font-semibold text-encre">
              <span>{isReading ? 'Lecture du fichier…' : fileName || 'Choisir un fichier CSV ou .xlsx'}</span>
              <span className="mt-1 text-xs font-normal text-encre-douce">La première ligne doit contenir les noms de colonnes.</span>
              <input type="file" accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => void handleFile(event)} className="sr-only" disabled={isReading} />
            </label>
            <SelectField
              libelle="Zone par défaut si le fichier n’a pas de colonne Zone"
              value={defaultZoneId}
              onChange={(event) => setDefaultZoneId(event.target.value)}
              options={zones.map((zone) => ({ valeur: zone.id, libelle: zone.name }))}
            />
          </Card>

          {headers.length > 0 && (
            <>
              <Card as="section" className="space-y-4 p-4 sm:p-5">
                <div>
                  <h2 className="font-bold text-encre">Correspondance des colonnes</h2>
                  <p className="mt-1 text-sm text-encre-douce">Associez les colonnes du fichier aux informations nécessaires. Le statut est facultatif.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(Object.keys(FIELD_LABELS) as ColumnField[]).map((field) => (
                    <SelectField
                      key={field}
                      libelle={FIELD_LABELS[field]}
                      value={String(mapping[field])}
                      onChange={(event) => setMapping({ ...mapping, [field]: Number(event.target.value) })}
                      options={[
                        { valeur: '-1', libelle: field === 'zone' || field === 'status' ? 'Aucune (facultatif)' : 'Choisir une colonne' },
                        ...headers.map((header, index) => ({ valeur: String(index), libelle: header })),
                      ]}
                    />
                  ))}
                </div>
              </Card>

              <Card as="section" className="overflow-hidden" aria-labelledby="import-preview-title">
                <div className="flex flex-col gap-3 border-b border-bordure p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 id="import-preview-title" className="font-bold text-encre">Aperçu avant validation</h2>
                    <p className="mt-1 text-sm text-encre-douce">{validRows.length} ligne(s) prête(s) · {invalidCount} ligne(s) à corriger ou ignorer</p>
                  </div>
                  <Button taille="compact" disabled={validRows.length === 0 || isImporting} chargement={isImporting} texteChargement="Importation…" onClick={() => void confirmImport()}>
                    Importer {validRows.length} local(aux)
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
                    <thead className="bg-fond text-xs text-encre-douce">
                      <tr>
                        <th className="p-3 font-semibold">Ligne</th>
                        <th className="p-3 font-semibold">Référence</th>
                        <th className="p-3 font-semibold">Type</th>
                        <th className="p-3 font-semibold">Loyer</th>
                        <th className="p-3 font-semibold">Zone</th>
                        <th className="p-3 font-semibold">Résultat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-bordure">
                      {previewRows.slice(0, 100).map((row) => {
                        const included = row.space !== null && !ignoredRows.has(row.rowNumber);
                        return (
                          <tr key={row.rowNumber} className={row.errors.length ? 'bg-alerte-doux' : ''}>
                            <td className="p-3">{row.rowNumber}</td>
                            <td className="p-3">{row.space?.code ?? row.values[mapping.code] ?? '—'}</td>
                            <td className="p-3">{row.space?.category ?? row.values[mapping.category] ?? '—'}</td>
                            <td className="p-3">{row.space ? `${row.space.monthlyRentFcfa.toLocaleString('fr-SN')} FCFA` : row.values[mapping.rent] ?? '—'}</td>
                            <td className="p-3">{row.space ? zones.find((zone) => zone.id === row.space?.zoneId)?.name : row.values[mapping.zone] || zones.find((zone) => zone.id === defaultZoneId)?.name}</td>
                            <td className="p-3">
                              {row.space ? (
                                <label className="inline-flex min-h-10 items-center gap-2">
                                  <input type="checkbox" checked={included} onChange={() => setIgnoredRows((current) => {
                                    const next = new Set(current);
                                    if (next.has(row.rowNumber)) next.delete(row.rowNumber);
                                    else next.add(row.rowNumber);
                                    return next;
                                  })} className="size-5 accent-primaire" />
                                  {included ? 'À importer' : 'Ignorée'}
                                </label>
                              ) : <span className="text-alerte">{row.errors.join(' · ')}</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {previewRows.length > 100 && <p className="border-t border-bordure p-3 text-xs text-encre-douce">Aperçu des 100 premières lignes sur {previewRows.length}. Seules les lignes cochées seront importées.</p>}
              </Card>
            </>
          )}
        </>
      )}
    </main>
  );
}
