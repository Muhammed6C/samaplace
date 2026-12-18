type ZipEntry = { name: string; compressedSize: number; method: number; localHeaderOffset: number };

function parseDelimitedText(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = [';', ',', '\t'].sort((left, right) =>
    firstLine.split(right).length - firstLine.split(left).length
  )[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && char === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some((value) => value.length > 0)) rows.push(row);
  if (quoted) throw new Error('Le fichier CSV contient un guillemet qui n’est pas refermé.');
  return rows;
}

function findZipEntries(buffer: ArrayBuffer): Map<string, ZipEntry> {
  const view = new DataView(buffer);
  const lowerBound = Math.max(0, view.byteLength - 65_557);
  let eocdOffset = -1;
  for (let offset = view.byteLength - 22; offset >= lowerBound; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      eocdOffset = offset;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('Le classeur Excel n’est pas un fichier XLSX valide.');
  const entryCount = view.getUint16(eocdOffset + 10, true);
  let offset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder();
  const entries = new Map<string, ZipEntry>();

  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('Le classeur Excel est incomplet.');
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(new Uint8Array(buffer, offset + 46, fileNameLength));
    entries.set(name, { name, compressedSize, method, localHeaderOffset });
    offset += 46 + fileNameLength + extraLength + commentLength;
  }
  return entries;
}

async function readZipEntry(buffer: ArrayBuffer, entry: ZipEntry): Promise<string> {
  const view = new DataView(buffer);
  const localOffset = entry.localHeaderOffset;
  if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('Le classeur Excel est incomplet.');
  const fileNameLength = view.getUint16(localOffset + 26, true);
  const extraLength = view.getUint16(localOffset + 28, true);
  const dataOffset = localOffset + 30 + fileNameLength + extraLength;
  const compressed = new Uint8Array(buffer.slice(dataOffset, dataOffset + entry.compressedSize));
  let output: Uint8Array;

  if (entry.method === 0) {
    output = compressed;
  } else if (entry.method === 8 && typeof DecompressionStream !== 'undefined') {
    const format = 'deflate-raw' as CompressionFormat;
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream(format));
    output = new Uint8Array(await new Response(stream).arrayBuffer());
  } else {
    throw new Error('Ce navigateur ne peut pas lire ce format de classeur Excel. Exportez-le en CSV.');
  }
  return new TextDecoder().decode(output);
}

function parseXml(xml: string): Document {
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  if (document.getElementsByTagName('parsererror').length) throw new Error('Une feuille du classeur Excel est illisible.');
  return document;
}

function columnIndex(reference: string): number {
  const letters = reference.match(/^[A-Z]+/i)?.[0]?.toUpperCase() ?? '';
  let result = 0;
  for (const char of letters) result = result * 26 + char.charCodeAt(0) - 64;
  return result - 1;
}

function parseWorksheet(xml: string, sharedStrings: string[]): string[][] {
  const document = parseXml(xml);
  const rows = Array.from(document.getElementsByTagName('row'));
  return rows.map((row) => {
    const values: string[] = [];
    for (const cell of Array.from(row.getElementsByTagName('c'))) {
      const index = columnIndex(cell.getAttribute('r') ?? '');
      const type = cell.getAttribute('t');
      const value = cell.getElementsByTagName('v')[0]?.textContent ?? '';
      let content = value;
      if (type === 's') content = sharedStrings[Number(value)] ?? '';
      if (type === 'inlineStr') {
        content = Array.from(cell.getElementsByTagName('t')).map((item) => item.textContent ?? '').join('');
      }
      values[index] = content;
    }
    return values.map((value) => value ?? '');
  });
}

async function parseXlsx(file: File): Promise<string[][]> {
  const buffer = await file.arrayBuffer();
  const entries = findZipEntries(buffer);
  const workbook = entries.get('xl/workbook.xml');
  const relationships = entries.get('xl/_rels/workbook.xml.rels');
  if (!workbook || !relationships) throw new Error('Le classeur XLSX ne contient pas de feuille lisible.');
  const workbookXml = parseXml(await readZipEntry(buffer, workbook));
  const relsXml = parseXml(await readZipEntry(buffer, relationships));
  const firstSheetId = workbookXml.getElementsByTagName('sheet')[0]?.getAttribute('r:id');
  const relationship = Array.from(relsXml.getElementsByTagName('Relationship'))
    .find((item) => item.getAttribute('Id') === firstSheetId);
  const target = relationship?.getAttribute('Target');
  if (!target) throw new Error('Le classeur XLSX ne contient pas de première feuille.');
  const worksheetPath = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`;
  const worksheet = entries.get(worksheetPath);
  if (!worksheet) throw new Error('La première feuille du classeur est introuvable.');

  const sharedEntry = entries.get('xl/sharedStrings.xml');
  const sharedStrings = sharedEntry
    ? Array.from(parseXml(await readZipEntry(buffer, sharedEntry)).getElementsByTagName('si'))
      .map((item) => Array.from(item.getElementsByTagName('t')).map((text) => text.textContent ?? '').join(''))
    : [];
  return parseWorksheet(await readZipEntry(buffer, worksheet), sharedStrings);
}

export async function readTabularFile(file: File): Promise<string[][]> {
  const extension = file.name.split('.').pop()?.toLocaleLowerCase('en');
  if (extension === 'csv' || extension === 'txt') {
    return parseDelimitedText(await file.text().then((text) => text.replace(/^\uFEFF/, '')));
  }
  if (extension === 'xlsx') return parseXlsx(file);
  throw new Error('Choisissez un fichier CSV ou Excel au format .xlsx.');
}
