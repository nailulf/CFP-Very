const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const UNITS = [
  '', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh',
  'delapan', 'sembilan', 'sepuluh', 'sebelas',
];

/** Today's calendar date in Jakarta, whatever timezone the server runs in. */
export function todayInJakarta(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
}

export function formatDate(iso: string, withDay = false): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (!iso || Number.isNaN(d.getTime())) return '';
  const date = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return withDay ? `${DAYS[d.getUTCDay()]}, ${date}` : date;
}

export function formatRupiah(n: number): string {
  return `Rp ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** Spells out 0–999 in Indonesian, e.g. 14 → "empat belas". */
export function terbilang(n: number): string {
  if (n === 0) return 'nol';
  if (n < 12) return UNITS[n];
  if (n < 20) return `${UNITS[n - 10]} belas`;
  if (n < 100) return `${UNITS[Math.floor(n / 10)]} puluh ${UNITS[n % 10]}`.trim();
  const rest = n % 100 ? ` ${terbilang(n % 100)}` : '';
  return n < 200 ? `seratus${rest}` : `${UNITS[Math.floor(n / 100)]} ratus${rest}`;
}

export const daysInWords = (n: number) => `${n} (${terbilang(n)})`;

/** "13:30" plus 75 minutes → "14.45" (wraps past midnight). */
export function clock(start: string, addMinutes = 0): string {
  const [h, m] = start.split(':').map(Number);
  const t = (h * 60 + m + addMinutes) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`;
}

export const timeRange = (start: string, from: number, to: number) =>
  `${clock(start, from)} – ${clock(start, to)}`;

const NUMBER_PATTERN = /^QTN\/([IVX]+)\/(\d{4})\/(\d+)$/;

export function buildQuotationNumber(date: string, sequence: number): string {
  const [year, month] = date.split('-');
  return `QTN/${ROMAN[Number(month) - 1]}/${year}/${String(sequence).padStart(3, '0')}`;
}

/** Keeps the month and year in a standard number in step with the quotation date. */
export function syncNumberToDate(number: string, date: string): string {
  const match = NUMBER_PATTERN.exec(number);
  return match && date ? buildQuotationNumber(date, Number(match[3])) : number;
}

/** Quotations numbered by hand before this tool existed, so it never reuses them. */
const LAST_MANUAL_SEQUENCE: Record<string, number> = { '2026': 3 };

/** The sequence runs across the whole year, not per month. */
export function nextQuotationNumber(date: string, existing: string[]): string {
  const year = date.slice(0, 4);
  const used = existing
    .map((n) => NUMBER_PATTERN.exec(n))
    .filter((m) => m?.[2] === year)
    .map((m) => Number(m![3]));
  return buildQuotationNumber(date, Math.max(LAST_MANUAL_SEQUENCE[year] ?? 0, ...used) + 1);
}
