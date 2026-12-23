import type { QuotationData } from './schema';
import { daysInWords, formatDate, formatRupiah, timeRange } from './format';

/**
 * The quotation as a list of layout blocks. The on-screen preview, the PDF and
 * the Word file each render this same list, so their content cannot drift apart.
 */

export type Align = 'left' | 'center' | 'right';

/** One line of text. `**bold**` is allowed in `text`; `marker` hangs to its left. */
export type Line = { text: string; marker?: string; level?: number };

export type TableBlock = {
  type: 'table';
  /** Widths are fractions of the page's content width. */
  columns: { label: string; width: number; align: Align }[];
  rows: Line[][][];
  footer: { tone: 'navy' | 'pale'; cells: { text: string; align: Align; span?: number }[] };
  valign: 'top' | 'center';
};

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'note'; text: string }
  | { type: 'info'; rows: { label: string; lines: Line[] }[] }
  | TableBlock
  | { type: 'list'; lines: Line[] }
  | { type: 'bank'; bank: string; number: string; holder: string };

export type QuotationDocument = {
  number: string;
  subtitle: string;
  meta: Extract<Block, { type: 'info' }>;
  addressee: string;
  company: string;
  body: Block[];
  closing: string[];
};

export const BRAND = {
  name: 'TEMANTUMBUH',
  tagline: 'Financial Planning & Education',
  footer: 'TemanTumbuh  ·  Financial Planning & Education',
  website: 'temantumbuh.com',
  email: 'adityacleverina@gmail.com',
  instagram: 'Instagram @verycleverina',
  whatsapp: 'WhatsApp +62 818-0648-4635',
  signer: 'Aditya Very Cleverina, CFP®',
  signerRole: 'Financial Planner | Co-Founder TemanTumbuh',
};

/** Document palette, from the design system tokens in CLAUDE.md. */
export const COLORS = {
  navy: '#153A56',
  mint: '#8AD6C1',
  pale: '#F0F7FA',
  line: '#E0EBF5',
  text: '#1A1918',
  muted: '#666666',
  white: '#FFFFFF',
};

export function totals(q: QuotationData) {
  const price = q.packages.reduce((sum, p) => sum + p.price, 0);
  const rate = q.taxPercent / 100;
  if (q.taxMode === 'neto') {
    const gross = Math.round(price / (1 - rate));
    return { price, gross, tax: gross - price, transfer: price };
  }
  const tax = q.taxMode === 'bruto' ? Math.round(price * rate) : 0;
  return { price, gross: price, tax, transfer: price - tax };
}

export const totalMinutes = (q: QuotationData) =>
  q.rundown.reduce((sum, r) => sum + r.minutes, 0);

/** Placeholder name → value. An empty value means the form field is still blank. */
export function tokenValues(q: QuotationData): Record<string, string> {
  const t = totals(q);
  const peserta = q.participants.trim();
  return {
    perusahaan: q.company.trim(),
    judul: q.programTitle.trim(),
    program: q.programName.trim(),
    tanggal_acara: formatDate(q.eventDate, true),
    durasi: totalMinutes(q) ? String(totalMinutes(q)) : '',
    peserta,
    maks_peserta: q.maxParticipants ? String(q.maxParticipants) : '',
    batas_konfirmasi: formatDate(q.confirmBy),
    harga: t.price ? formatRupiah(t.price) : '',
    bruto: t.price ? formatRupiah(t.gross) : '',
    nilai_pajak: t.price ? formatRupiah(t.tax) : '',
    pajak: `PPh Pasal ${q.taxArticle}`,
    tempo_bayar: daysInWords(q.paymentDueDays),
  };
}

const TOKEN = /\{([a-z_]+)\}/g;

function fillTokens(text: string, values: Record<string, string>): string {
  return text.replace(TOKEN, (whole, name: string) =>
    name in values ? values[name] || `[${name.replace(/_/g, ' ')}]` : whole,
  );
}

const LIST_LINE = /^(\s*)(?:([-•*])|(\d+[.)]|[a-z][.)]))\s+(.*)$/;

/** Splits textarea content into lines, recognising "1. ", "a. ", "- " and indentation. */
export function parseLines(text: string, defaultMarker?: string): Line[] {
  return text
    .split('\n')
    .filter((raw) => raw.trim())
    .map((raw) => {
      const m = LIST_LINE.exec(raw);
      const indent = (m ? m[1] : /^\s*/.exec(raw)![0]).replace(/\t/g, '  ').length;
      const level = Math.min(Math.floor(indent / 2), 3);
      if (!m) return { text: raw.trim(), marker: defaultMarker, level };
      return { text: m[4].trim(), marker: m[2] ? '•' : m[3], level };
    });
}

/** Splits "a **b** c" into runs so every renderer treats bold the same way. */
export function parseBold(text: string): { text: string; bold: boolean }[] {
  return text
    .split('**')
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((run) => run.text);
}

const paragraphs = (text: string) =>
  text.split(/\n+/).map((p) => p.trim()).filter(Boolean);

export function buildDocument(q: QuotationData): QuotationDocument {
  const values = tokenValues(q);
  const fill = (text: string) => fillTokens(text, values);
  const orBlank = (text: string, name: string) => text.trim() || `[${name}]`;
  const lines = (text: string, marker?: string) => parseLines(fill(text), marker);
  const one = (text: string): Line[] => [{ text }];

  const t = totals(q);
  const minutes = totalMinutes(q);
  const company = orBlank(q.company, 'perusahaan');
  const team = q.picTeam.trim();
  const pic = q.picName.trim();
  const eventDate = values.tanggal_acara || '[tanggal acara]';
  const programName = orBlank(q.programName, 'nama program');
  const range = (from: number, to: number) =>
    q.startTime ? timeRange(q.startTime, from, to) : '[jam]';

  const rundownRows = q.rundown.map((row, i) => {
    const from = q.rundown.slice(0, i).reduce((sum, r) => sum + r.minutes, 0);
    return [
      one(range(from, from + row.minutes)),
      one(fill(row.agenda)),
      one(`${row.minutes} menit`),
    ];
  });

  const taxLabel = `${values.pajak} (${String(q.taxPercent).replace('.', ',')}%)`;
  const paymentRows: [string, string][] = {
    neto: [
      ['Biaya program (neto, diterima TemanTumbuh)', formatRupiah(t.price)],
      [`${taxLabel}, ditanggung perusahaan`, formatRupiah(t.tax)],
      ['Nilai bruto (dasar bukti potong)', formatRupiah(t.gross)],
    ] as [string, string][],
    bruto: [
      ['Biaya program (bruto)', formatRupiah(t.price)],
      [`Potongan ${taxLabel} oleh perusahaan`, `– ${formatRupiah(t.tax)}`],
    ] as [string, string][],
    tanpa: [['Biaya program', formatRupiah(t.price)]] as [string, string][],
  }[q.taxMode];

  // Sections are lettered as they are added, so an emptied one leaves no gap.
  const body: Block[] = [];
  let letter = 65;
  const section = (title: string, blocks: Block[]) => {
    if (blocks.length === 0) return;
    body.push({ type: 'heading', text: `${String.fromCharCode(letter++)}.  ${title}` }, ...blocks);
  };
  const note = (text: string): Block[] =>
    text.trim() ? [{ type: 'note', text: fill(text.trim()) }] : [];
  const list = (text: string): Block[] =>
    text.trim() ? [{ type: 'list', lines: lines(text, '•') }] : [];

  section('Detail Kegiatan', [
    {
      type: 'info',
      rows: [
        { label: 'Nama Program', lines: one(programName) },
        { label: 'Hari / Tanggal', lines: one(eventDate) },
        { label: 'Waktu', lines: one(`${range(0, minutes)} WIB (${minutes} menit)`) },
        { label: 'Format', lines: lines(q.format) },
        { label: 'Peserta', lines: lines(q.participants) },
        { label: 'Fasilitator', lines: lines(q.facilitator) },
        { label: 'Fokus Materi', lines: lines(q.material) },
      ].filter((row) => row.lines.length > 0),
    },
  ]);

  if (q.rundown.length > 0) {
    section('Rundown Acara', [
      {
        type: 'table',
        valign: 'center',
        columns: [
          { label: 'Waktu', width: 0.21, align: 'left' },
          { label: 'Agenda', width: 0.63, align: 'left' },
          { label: 'Durasi', width: 0.16, align: 'right' },
        ],
        rows: rundownRows,
        footer: {
          tone: 'pale',
          cells: [
            { text: range(0, minutes), align: 'left' },
            { text: 'Total', align: 'left' },
            { text: `${minutes} menit`, align: 'right' },
          ],
        },
      },
      ...note(q.rundownNote),
    ]);
  }

  section('Rincian Biaya Program', [
    {
      type: 'table',
      valign: 'top',
      columns: [
        { label: 'No.', width: 0.07, align: 'center' },
        { label: 'Paket / Ruang Lingkup', width: 0.55, align: 'left' },
        { label: 'Volume', width: 0.19, align: 'left' },
        { label: 'Harga', width: 0.19, align: 'right' },
      ],
      rows: q.packages.map((p, i) => [
        one(`**${i + 1}**`),
        [{ text: `**${fill(p.name).replace(/\*\*/g, '')}**` }, ...lines(p.scope, '•')],
        one(fill(p.volume)),
        one(`**${formatRupiah(p.price)}**`),
      ]),
      footer: {
        tone: 'navy',
        cells: [
          { text: 'TOTAL BIAYA PROGRAM', align: 'left', span: 3 },
          { text: formatRupiah(t.price), align: 'right' },
        ],
      },
    },
  ]);

  section('Skema Pembayaran & Perpajakan', [
    {
      type: 'table',
      valign: 'center',
      columns: [
        { label: 'Komponen', width: 0.73, align: 'left' },
        { label: 'Nilai', width: 0.27, align: 'right' },
      ],
      rows: paymentRows.map(([label, value]) => [one(label), one(value)]),
      footer: {
        tone: 'pale',
        cells: [
          { text: 'Nilai transfer ke rekening TemanTumbuh', align: 'left' },
          { text: formatRupiah(t.transfer), align: 'right' },
        ],
      },
    },
    ...(q.paymentTerms.trim()
      ? [{ type: 'subheading', text: 'Ketentuan pelengkap:' } as Block, ...list(q.paymentTerms)]
      : []),
    { type: 'subheading', text: 'Pembayaran ditransfer ke:' },
    { type: 'bank', ...q.payment },
  ]);

  section('Ketentuan Penawaran', list(q.offerTerms));

  const profile = q.profile
    .map((row) => ({ label: row.label.trim(), lines: lines(row.value) }))
    .filter((row) => row.label && row.lines.length > 0);
  if (profile.length > 0) {
    section('Profil & Kredensial Fasilitator', [
      { type: 'info', rows: profile },
      ...note(q.profileNote),
    ]);
  }

  return {
    number: q.number,
    subtitle: `${q.programTitle.trim()} — ${company}`,
    meta: {
      type: 'info',
      rows: [
        { label: 'Quotation No.', lines: one(orBlank(q.number, 'nomor')) },
        { label: 'Tanggal', lines: one(formatDate(q.date) || '[tanggal]') },
        {
          label: 'Masa Berlaku',
          lines: one(`${daysInWords(q.validityDays)} hari kalender sejak tanggal quotation terbit`),
        },
        {
          label: 'Kepada',
          lines: one(team && pic ? `${team}, Up. ${pic}` : team || pic || '[penerima]'),
        },
        { label: 'Instansi', lines: one(company) },
        {
          label: 'Perihal',
          lines: one(`Penawaran Biaya — ${q.programTitle.trim()} “${programName}”, ${eventDate}`),
        },
      ],
    },
    addressee: `Yth. ${team || pic || '[penerima]'}`,
    company,
    body: [
      ...paragraphs(q.opening).map((text): Block => ({ type: 'paragraph', text: fill(text) })),
      ...body,
    ],
    closing: paragraphs(q.closing).map(fill),
  };
}

const FIELD_FOR_TOKEN: Record<string, string> = {
  batas_konfirmasi: 'Batas konfirmasi',
  maks_peserta: 'Batas maksimal peserta',
  peserta: 'Peserta',
  judul: 'Judul program',
};

/** `errors` block the download (the document would have holes); `warnings` do not. */
export function checkQuotation(q: QuotationData): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const need = (ok: unknown, label: string) => {
    if (!ok) errors.push(`${label} belum diisi.`);
  };
  need(q.number.trim(), 'Nomor quotation');
  need(q.date, 'Tanggal quotation');
  need(q.validityDays, 'Masa berlaku');
  need(q.company.trim(), 'Nama perusahaan');
  need(q.picTeam.trim() || q.picName.trim(), 'Tim atau nama PIC');
  need(q.programName.trim(), 'Nama program');
  need(q.eventDate, 'Tanggal training');
  need(q.startTime, 'Jam mulai');
  need(totalMinutes(q), 'Rundown');
  need(q.packages.length > 0 && q.packages.every((p) => p.price > 0), 'Harga paket');
  need(q.payment.bank.trim() && q.payment.number.trim(), 'Rekening pembayaran');

  const values = tokenValues(q);
  const templated = [
    q.opening, q.format, q.participants, q.facilitator, q.material, q.rundownNote,
    q.paymentTerms, q.offerTerms, q.profileNote, q.closing,
    ...q.rundown.map((r) => r.agenda),
    ...q.packages.flatMap((p) => [p.name, p.scope, p.volume]),
    ...q.profile.map((r) => r.value),
  ].join('\n');
  for (const name of new Set([...templated.matchAll(TOKEN)].map((m) => m[1]))) {
    if (!(name in values)) warnings.push(`Kode {${name}} tidak dikenal dan akan tercetak apa adanya.`);
    else if (!values[name] && FIELD_FOR_TOKEN[name]) need(false, FIELD_FOR_TOKEN[name]);
  }

  if (q.date && q.eventDate && q.eventDate < q.date)
    warnings.push('Tanggal training lebih awal dari tanggal quotation.');
  if (q.confirmBy && q.date && q.confirmBy < q.date)
    warnings.push('Batas konfirmasi lebih awal dari tanggal quotation.');
  if (q.confirmBy && q.eventDate && q.confirmBy >= q.eventDate)
    warnings.push('Batas konfirmasi harus sebelum tanggal training.');
  if (q.rundown.some((r) => !r.agenda.trim() || !r.minutes))
    warnings.push('Ada baris rundown tanpa agenda atau durasi.');
  return { errors, warnings };
}

export function exportFileName(q: QuotationData, extension: string): string {
  const company = q.company.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Klien';
  return `Quotation_TemanTumbuh_${company}.${extension}`;
}
