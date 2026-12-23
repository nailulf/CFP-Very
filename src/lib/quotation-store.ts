import 'server-only';
import {
  appendSheetRow, deleteSheetRow, ensureSheetTab, readSheetValues, updateSheetRange,
} from './google-sheets';
import { sanitizeCell } from './sheets-sanitize';
import { totals } from './quotation/document';
import { quotationSchema, type QuotationData, type QuotationStatus } from './quotation/schema';

export type StoredQuotation = {
  id: string;
  savedAt: string;
  status: QuotationStatus;
  data: QuotationData;
};

const HEADERS = [
  'ID', 'Saved At', 'Status', 'Quotation #', 'Quotation Date', 'Company', 'PIC',
  'Event Date', 'Total', 'Saved By', 'Payload',
];
const COL = { ID: 0, SAVED_AT: 1, STATUS: 2, PAYLOAD: 10 };
const LAST_COL = 'K';

/** Google Sheets rejects cells above 50,000 characters. */
const MAX_PAYLOAD = 49_000;

/** An expected problem whose message is safe to show the admin. */
export class QuotationSaveError extends Error {}

function config() {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!sheetId) throw new Error('GOOGLE_SHEET_ID is not configured.');
  const tab = process.env.GOOGLE_QUOTATION_SHEET_TAB || 'Quotations';
  return { sheetId, tab, range: `${tab}!A:${LAST_COL}` };
}

/** Creates the tab on first use, so there is nothing to set up by hand. */
async function readRows(): Promise<string[][]> {
  const { sheetId, tab, range } = config();
  await ensureSheetTab(sheetId, tab);
  return readSheetValues(sheetId, range);
}

function parseRow(row: string[]): StoredQuotation | null {
  if (!row[COL.ID] || !row[COL.PAYLOAD]) return null;
  try {
    const parsed = quotationSchema.safeParse(JSON.parse(row[COL.PAYLOAD]));
    if (!parsed.success) return null;
    return {
      id: row[COL.ID],
      savedAt: row[COL.SAVED_AT] || '',
      status: row[COL.STATUS] === 'Final' ? 'Final' : 'Draft',
      data: parsed.data,
    };
  } catch {
    return null; // header row, or a payload edited by hand
  }
}

/** Newest first. */
export async function listQuotations(): Promise<StoredQuotation[]> {
  const rows = await readRows();
  return rows.map(parseRow).filter((q): q is StoredQuotation => q !== null).reverse();
}

export async function getQuotation(id: string): Promise<StoredQuotation | null> {
  return (await listQuotations()).find((q) => q.id === id) ?? null;
}

/** Creates a quotation, or overwrites the one with `id`. Returns null if `id` is gone. */
export async function saveQuotation(args: {
  id?: string;
  status: QuotationStatus;
  data: QuotationData;
  savedBy: string;
}): Promise<string | null> {
  const { sheetId, tab, range } = config();
  const { data, status, savedBy } = args;
  const payload = JSON.stringify(data);
  if (payload.length > MAX_PAYLOAD) {
    throw new QuotationSaveError('Isi quotation terlalu panjang untuk disimpan.');
  }

  const rows = await readRows();
  const number = data.number.trim();
  const clash = rows.map(parseRow).find((q) => q && q.id !== args.id && q.data.number.trim() === number);
  if (number && clash) {
    throw new QuotationSaveError(
      `Nomor ${number} sudah dipakai untuk ${clash.data.company || 'quotation lain'}.`,
    );
  }

  const id = args.id ?? crypto.randomUUID();
  const record = [
    id,
    new Date().toISOString(),
    status,
    sanitizeCell(number),
    data.date,
    sanitizeCell(data.company),
    sanitizeCell([data.picTeam, data.picName].filter(Boolean).join(' / ')),
    data.eventDate,
    totals(data).price,
    sanitizeCell(savedBy),
    payload,
  ];

  if (args.id) {
    const index = rows.findIndex((r) => r[COL.ID] === args.id);
    if (index < 0) return null;
    await updateSheetRange(sheetId, `${tab}!A${index + 1}:${LAST_COL}${index + 1}`, [record]);
    return id;
  }
  if (rows.length === 0) await appendSheetRow(sheetId, range, HEADERS);
  await appendSheetRow(sheetId, range, record);
  return id;
}

export async function deleteQuotation(id: string): Promise<boolean> {
  const { sheetId, tab } = config();
  const index = (await readRows()).findIndex((r) => r[COL.ID] === id);
  if (index < 0) return false;
  await deleteSheetRow(sheetId, tab, index);
  return true;
}
