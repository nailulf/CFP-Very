import { describe, expect, it } from 'vitest';
import { buildDocument, checkQuotation, parseBold, parseLines, totals, type Block } from './document';
import { renderQuotationDocx } from './docx';
import {
  buildQuotationNumber, clock, formatDate, nextQuotationNumber, syncNumberToDate, terbilang, todayInJakarta,
} from './format';
import { renderQuotationPdf } from './pdf';
import { quotationSchema, type QuotationData } from './schema';
import { createQuotation, RUNDOWN_TEMPLATES } from './template';

const payment = { bank: 'BANK BNI', number: '123', holder: 'Contoh' };
const blank = () => createQuotation({ number: 'QTN/XII/2026/004', date: '2026-12-21', payment });
const complete = (patch: Partial<QuotationData> = {}): QuotationData => ({
  ...blank(),
  company: 'PT Contoh',
  picName: 'Ibu Sari',
  programName: 'Kelola Gaji',
  eventDate: '2026-12-29',
  startTime: '13:30',
  confirmBy: '2026-12-23',
  rundown: RUNDOWN_TEMPLATES[1].rows,
  packages: [{ name: '{program}', scope: '- Satu\n- Dua', volume: '1 sesi', price: 4_500_000 }],
  ...patch,
});
const headings = (blocks: Block[]) => blocks.flatMap((b) => (b.type === 'heading' ? [b.text] : []));

describe('format', () => {
  it('writes Indonesian dates and numbers', () => {
    expect(formatDate('2026-12-29', true)).toBe('Selasa, 29 Desember 2026');
    expect(formatDate('')).toBe('');
    expect([14, 30, 100, 121, 999].map(terbilang)).toEqual([
      'empat belas', 'tiga puluh', 'seratus', 'seratus dua puluh satu',
      'sembilan ratus sembilan puluh sembilan',
    ]);
    expect(clock('13:30', 180)).toBe('16.30');
    expect(clock('23:30', 60)).toBe('00.30');
  });

  it('uses the Jakarta date', () => {
    expect(todayInJakarta(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  });

  it('continues the yearly sequence and follows the date', () => {
    expect(nextQuotationNumber('2026-12-23', [])).toBe('QTN/XII/2026/004');
    expect(nextQuotationNumber('2026-12-23', ['QTN/XI/2026/011', 'custom'])).toBe('QTN/XII/2026/012');
    expect(nextQuotationNumber('2027-01-02', ['QTN/XII/2026/011'])).toBe('QTN/I/2027/001');
    expect(syncNumberToDate(buildQuotationNumber('2026-12-31', 7), '2027-01-02')).toBe('QTN/I/2027/007');
    expect(syncNumberToDate('ABC-1', '2027-01-02')).toBe('ABC-1');
  });
});

describe('totals', () => {
  it('matches the figures in the issued quotations', () => {
    expect(totals(complete())).toEqual({ price: 4_500_000, gross: 4_591_837, tax: 91_837, transfer: 4_500_000 });
    const price = [{ name: '', scope: '', volume: '', price: 2_500_000 }];
    expect(totals(complete({ packages: price }))).toMatchObject({ gross: 2_551_020, tax: 51_020 });
  });
  it('handles the other tax schemes', () => {
    expect(totals(complete({ taxMode: 'bruto' }))).toMatchObject({ tax: 90_000, transfer: 4_410_000 });
    expect(totals(complete({ taxMode: 'tanpa' }))).toMatchObject({ tax: 0, transfer: 4_500_000 });
  });
});

describe('text parsing', () => {
  it('recognises numbers, bullets, nesting and plain lines', () => {
    expect(parseLines('1. Satu\n  - Sub\n\nBiasa\n**Tebal** x')).toEqual([
      { text: 'Satu', marker: '1.', level: 0 },
      { text: 'Sub', marker: '•', level: 1 },
      { text: 'Biasa', marker: undefined, level: 0 },
      { text: '**Tebal** x', marker: undefined, level: 0 },
    ]);
  });
  it('splits bold runs', () => {
    expect(parseBold('a **b** c').map((r) => r.bold)).toEqual([false, true, false]);
  });
});

describe('buildDocument', () => {
  it('fills placeholders everywhere and letters the sections', () => {
    const doc = buildDocument(complete());
    expect(JSON.stringify(doc)).not.toMatch(/\{[a-z_]+\}|\[[a-z ]+\]/);
    expect(headings(doc.body).map((h) => h[0]).join('')).toBe('ABCDEF');
    expect(JSON.stringify(doc.meta)).toContain('Tim Human Resources, Up. Ibu Sari');
  });
  it('re-letters when a section is empty', () => {
    const doc = buildDocument(complete({ offerTerms: '' }));
    expect(headings(doc.body).at(-1)).toBe('E.  Profil & Kredensial Fasilitator');
  });
});

describe('checkQuotation', () => {
  it('accepts a complete quotation and an unfinished draft still saves', () => {
    expect(checkQuotation(complete())).toEqual({ errors: [], warnings: [] });
    expect(quotationSchema.safeParse(blank()).success).toBe(true);
    expect(checkQuotation(blank()).errors).toContain('Nama perusahaan belum diisi.');
  });
  it('needs a confirmation date only while the terms mention it', () => {
    expect(checkQuotation(complete({ confirmBy: '' })).errors).toEqual(['Batas konfirmasi belum diisi.']);
    expect(checkQuotation(complete({ confirmBy: '', offerTerms: '- Bebas' })).errors).toEqual([]);
  });
  it('warns about dates in the wrong order and unknown placeholders', () => {
    expect(checkQuotation(complete({ confirmBy: '2027-01-05' })).warnings).toHaveLength(1);
    expect(checkQuotation(complete({ closing: '{salah}' })).warnings[0]).toContain('{salah}');
  });
});

describe('files', () => {
  it('renders a PDF and a Word file', async () => {
    const [pdf, docx] = await Promise.all([renderQuotationPdf(complete()), renderQuotationDocx(complete())]);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(docx.subarray(0, 2).toString()).toBe('PK');
  }, 20_000);
});
