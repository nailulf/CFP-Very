import 'server-only';
import { appendSheetRow, ensureSheetTab, readSheetValues, updateSheetRange } from './google-sheets';
import type { Lead } from '@/app/financial-health-check/lib/schema';
import type { HealthCheckResults } from '@/app/financial-health-check/lib/types';

// Not the old "Health Check Leads" tab: its columns belong to the longer form.
const TAB = 'Health Check Results';

export const HEALTH_CHECK_HEADERS = [
  'Waktu (WIB)', 'Email', 'Nama', 'WhatsApp', 'Bahasa', 'Setuju disimpan', 'Skor', 'Kategori',
  'Status pernikahan', 'Tanggungan', 'Pekerjaan',
  'Penghasilan/bln', 'Pengeluaran rutin/bln', 'Cicilan/bln', 'Tabungan+investasi/bln',
  'Kas & tabungan', 'Investasi', 'Properti, kendaraan, aset lain', 'Total utang',
  'Asuransi kesehatan', 'Asuransi jiwa', 'Uang pertanggungan jiwa',
  'Dana darurat (bulan)', 'Status dana darurat',
  'Rasio tabungan (%)', 'Status rasio tabungan',
  'Rasio cicilan (%)', 'Status rasio cicilan',
  'Kekayaan bersih (%)', 'Status kekayaan bersih',
  'Investasi/kekayaan bersih (%)', 'Status investasi',
  'Utang/aset (%)', 'Status utang/aset',
  'Proteksi (0-4)', 'Status proteksi', 'Email laporan',
] as const;

/** Per WIB day. Real visitors stay far below these; they stop a bot from flooding the Sheet. */
export const DAILY_LIMIT = 300;
export const DAILY_LIMIT_PER_EMAIL = 5;
/**
 * Report emails stop earlier than saving does. They share the Gmail allowance with
 * booking confirmations; visitors past the limit still see the full result.
 */
export const DAILY_EMAIL_LIMIT = 80;
export const DAILY_EMAIL_LIMIT_PER_EMAIL = 3;

const EMAIL_COLUMN = 'AK';
const LAST_HEADER = HEALTH_CHECK_HEADERS[HEALTH_CHECK_HEADERS.length - 1];

const LABELS = {
  single: 'Lajang', married: 'Menikah', divorced: 'Cerai',
  employee: 'Karyawan', civilServant: 'PNS/TNI/Polri', business: 'Wirausaha',
  freelancer: 'Freelancer', notWorking: 'Belum bekerja',
  bpjs: 'BPJS saja', bpjsPrivate: 'BPJS + swasta', private: 'Swasta saja', none: 'Tidak punya',
  excellent: 'Sangat Sehat', good: 'Sehat', fair: 'Cukup', attention: 'Perlu Perhatian',
  green: 'Sehat', yellow: 'Cukup', red: 'Perlu dibenahi',
} as const;

/** "2026-12-25 13:05:09" in Jakarta time. */
const wibTimestamp = (date: Date) => date.toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });
const round = (value: number | null) => (value === null ? '' : Math.round(value * 10) / 10);

/**
 * The spreadsheet that holds visitors' finances. Set GOOGLE_HEALTH_CHECK_SHEET_ID to keep
 * them in a separate file, so access to bookings and invoices does not include them.
 */
function spreadsheetId(): string {
  const id = process.env.GOOGLE_HEALTH_CHECK_SHEET_ID || process.env.GOOGLE_SHEET_ID;
  if (!id) throw new Error('GOOGLE_HEALTH_CHECK_SHEET_ID or GOOGLE_SHEET_ID is not configured.');
  return id;
}

export type SaveResult =
  | { status: 'limited' }
  | { status: 'saved'; /** Sheet row, or null if unknown. */ row: number | null; mayEmail: boolean };

/** Save one lead. Throws when the Sheet cannot be reached, so the visitor can try again. */
export async function saveHealthCheckLead(
  lead: Lead,
  results: HealthCheckResults,
  now = new Date(),
): Promise<SaveResult> {
  const id = spreadsheetId();
  await ensureSheetTab(id, TAB);
  // Row 1 on its own: tabs made before the email column was added lack its header.
  const [existing, [headers = []] = []] = await Promise.all([
    readSheetValues(id, `${TAB}!A:B`),
    readSheetValues(id, `${TAB}!1:1`),
  ]);
  const time = wibTimestamp(now);

  const countToday = (rows: string[][]) => {
    const today = rows.filter(([at]) => at?.startsWith(time.slice(0, 10)));
    return { all: today.length, email: today.filter(([, email]) => email === lead.contact.email).length };
  };
  const before = countToday(existing);
  if (before.all >= DAILY_LIMIT || before.email >= DAILY_LIMIT_PER_EMAIL) return { status: 'limited' };

  const range = `${TAB}!A:${EMAIL_COLUMN}`;
  if (existing.length === 0) await appendSheetRow(id, range, [...HEALTH_CHECK_HEADERS], 'RAW');

  const { contact, answers: a } = lead;
  const { ratios } = results;
  const written = await appendSheetRow(
    id,
    range,
    [
      time, contact.email, contact.name, contact.phone, lead.lang, 'Ya',
      Math.round(results.overallScore), LABELS[results.overallLevel],
      LABELS[a.maritalStatus], a.dependents === 4 ? '4+' : a.dependents, LABELS[a.jobStatus],
      a.income, a.livingCosts, a.debtPayment, a.monthlySavings,
      a.cash, a.investments, a.otherAssets, a.debts,
      LABELS[a.healthInsurance], a.hasLifeInsurance ? 'Punya' : 'Tidak punya', a.lifeCoverage,
      ...([
        'emergencyFund', 'savingRatio', 'debtServiceRatio', 'solvencyRatio',
        'assetNetWorthRatio', 'debtAssetRatio', 'insuranceCoverage',
      ] as const).flatMap((key) => [round(ratios[key].value), LABELS[ratios[key].status]]),
      'Belum terkirim',
    ],
    'RAW',
  );

  const row = Number(/!\$?[A-Z]+\$?(\d+)/.exec(written)?.[1]) || null;
  return { status: 'saved', row, mayEmail: await mayEmail() };

  /** The lead is stored by now, so nothing here may make the save look failed. */
  async function mayEmail(): Promise<boolean> {
    try {
      if (headers[0] === HEALTH_CHECK_HEADERS[0] && headers.length < HEALTH_CHECK_HEADERS.length) {
        await updateSheetRange(id, `${TAB}!${EMAIL_COLUMN}1`, [[LAST_HEADER]]);
      }
      // Count again, up to this row: requests that arrive together all saw the same earlier count.
      const rows = await readSheetValues(id, `${TAB}!A:B`);
      const after = countToday(row ? rows.slice(0, row) : rows);
      return after.all <= DAILY_EMAIL_LIMIT && after.email <= DAILY_EMAIL_LIMIT_PER_EMAIL;
    } catch {
      console.error('Health check email limits could not be checked; the report is not emailed.');
      return false;
    }
  }
}

/** Note in the Sheet that the report went out. Best effort. */
export async function markReportEmailed(row: number): Promise<void> {
  try {
    await updateSheetRange(spreadsheetId(), `${TAB}!${EMAIL_COLUMN}${row}`, [['Terkirim']]);
  } catch {
    console.error('Health check report was emailed, but the Sheet was not updated.');
  }
}
