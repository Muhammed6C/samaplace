import type { Space, Zone } from '@core/contracts/domain-types';

export type ImportRowStatus = 'VALID' | 'DUPLICATE' | 'ERROR';

export interface ParsedSpacePreviewRow {
  rowNumber: number;
  code: string;
  category: string;
  rentRaw: string;
  monthlyRentFcfa: number | null;
  statusRaw: string;
  occupancyStatus: Space['occupancyStatus'];
  zoneName: string;
  zoneId: string | null;
  status: ImportRowStatus;
  errorMessage: string | null;
}

export const SAMPLE_SPACES_CSV = [
  'code;categorie;loyer;statut;zone',
  'B-101;Boutique;75000;Disponible;',
  'B-102;Boutique;65000;Occupé;',
  'K-201;Kiosque;40000;En travaux;',
].join('\n');

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('fr');
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function parseRentFcfa(raw: string): number | null {
  const cleaned = raw.replace(/[\s\u00a0]/g, '').replace(/(?:FCFA|CFA|F)/gi, '');
  if (!/^\d+$/.test(cleaned)) return null;
  const amount = Number(cleaned);
  return Number.isInteger(amount) && amount >= 0 ? amount : null;
}

function parseOccupancyStatus(raw: string): Space['occupancyStatus'] | null {
  const norm = normalizeText(raw);
  if (!norm || ['disponible', 'libre', 'available'].includes(norm)) return 'AVAILABLE';
  if (['occupe', 'occupied', 'loue'].includes(norm)) return 'OCCUPIED';
  if (['travaux', 'en travaux', 'maintenance'].includes(norm)) return 'MAINTENANCE';
  return null;
}

function detectColumnIndices(headers: string[]) {
  const normalized = headers.map((h) => normalizeText(h).replace(/[\s_-]/g, ''));
  const findIdx = (aliases: string[]) => normalized.findIndex((h) => aliases.includes(h));

  return {
    code: findIdx(['code', 'reference', 'ref', 'local', 'numero', 'referencedulocal']),
    category: findIdx(['categorie', 'category', 'type', 'typelocal', 'typedelocal']),
    rent: findIdx(['loyer', 'loyermensuel', 'prix', 'montant', 'monthlyrent']),
    status: findIdx(['statut', 'status', 'occupation']),
    zone: findIdx(['zone', 'nomzone']),
  };
}

/**
 * Analyse un texte CSV/TSV et prépare un aperçu avec détection des doublons et des erreurs.
 */
export function parseSpacesCsvPreview(params: {
  text: string;
  zones: Zone[];
  existingSpaces: Space[];
  defaultZoneId: string;
}): ParsedSpacePreviewRow[] {
  const { text, zones, existingSpaces, defaultZoneId } = params;
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headerLine = lines[0] ?? '';
  const delimiter = headerLine.includes(';')
    ? ';'
    : headerLine.includes('\t')
      ? '\t'
      : ',';
  const headers = splitCsvLine(headerLine, delimiter);
  const cols = detectColumnIndices(headers);

  const existingCodes = new Set(existingSpaces.map((s) => normalizeText(s.code)));
  const seenInFile = new Set<string>();
  const zoneByName = new Map(zones.map((z) => [normalizeText(z.name), z]));
  const zoneById = new Map(zones.map((z) => [z.id, z]));

  return lines.slice(1).map((line, index) => {
    const cells = splitCsvLine(line, delimiter);
    const code = (cols.code >= 0 ? cells[cols.code] : cells[0])?.trim() ?? '';
    const category = (cols.category >= 0 ? cells[cols.category] : cells[1])?.trim() ?? '';
    const rentRaw = (cols.rent >= 0 ? cells[cols.rent] : cells[2])?.trim() ?? '';
    const statusRaw = (cols.status >= 0 ? cells[cols.status] : cells[3])?.trim() ?? '';
    const zoneRaw = (cols.zone >= 0 ? cells[cols.zone] : cells[4])?.trim() ?? '';

    const monthlyRentFcfa = parseRentFcfa(rentRaw);
    const parsedStatus = parseOccupancyStatus(statusRaw);
    const matchedZone = zoneRaw
      ? zoneByName.get(normalizeText(zoneRaw)) ?? null
      : zoneById.get(defaultZoneId) ?? null;

    const normCode = normalizeText(code);
    let status: ImportRowStatus = 'VALID';
    let errorMessage: string | null = null;

    if (!code || !category) {
      status = 'ERROR';
      errorMessage = 'Code ou type de local manquant.';
    } else if (monthlyRentFcfa === null) {
      status = 'ERROR';
      errorMessage = 'Loyer FCFA invalide (entier positif requis).';
    } else if (!parsedStatus) {
      status = 'ERROR';
      errorMessage = 'Statut inconnu (Disponible, Occupé ou En travaux).';
    } else if (!matchedZone) {
      status = 'ERROR';
      errorMessage = 'Zone introuvable.';
    } else if (existingCodes.has(normCode) || seenInFile.has(normCode)) {
      status = 'DUPLICATE';
      errorMessage = existingCodes.has(normCode)
        ? 'Existe déjà dans votre espace.'
        : 'Doublon dans le fichier.';
    }

    if (normCode) seenInFile.add(normCode);

    return {
      rowNumber: index + 2,
      code,
      category,
      rentRaw,
      monthlyRentFcfa,
      statusRaw: statusRaw || 'Disponible',
      occupancyStatus: parsedStatus ?? 'AVAILABLE',
      zoneName: matchedZone?.name ?? (zoneRaw || '—'),
      zoneId: matchedZone?.id ?? null,
      status,
      errorMessage,
    };
  });
}
