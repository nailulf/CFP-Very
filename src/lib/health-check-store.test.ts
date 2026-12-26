import { beforeEach, describe, expect, it, vi } from 'vitest';

const readSheetValues = vi.fn();
const appendSheetRow = vi.fn();
const ensureSheetTab = vi.fn();
const updateSheetRange = vi.fn();
const sendMail = vi.fn();
vi.mock('./google-sheets', () => ({
  readSheetValues: (...a: unknown[]) => readSheetValues(...a),
  appendSheetRow: (...a: unknown[]) => appendSheetRow(...a),
  ensureSheetTab: (...a: unknown[]) => ensureSheetTab(...a),
  updateSheetRange: (...a: unknown[]) => updateSheetRange(...a),
}));
vi.mock('./mailer', () => ({ sendMail: (...a: unknown[]) => sendMail(...a) }));
vi.mock('./settings-store', () => ({ getStartingPrice: async () => 500_000 }));

import { computeHealthCheckResults } from '@/app/financial-health-check/lib/calculations';
import type { Lead } from '@/app/financial-health-check/lib/schema';
import { POST } from '@/app/api/health-check-lead/route';
import * as report from './health-check-report';
import {
  DAILY_EMAIL_LIMIT, DAILY_EMAIL_LIMIT_PER_EMAIL, DAILY_LIMIT, DAILY_LIMIT_PER_EMAIL, HEALTH_CHECK_HEADERS,
  saveHealthCheckLead,
} from './health-check-store';

const lead: Lead = {
  contact: { name: 'Rina', email: 'rina@example.com', phone: '0812 3456 789' },
  consent: true,
  lang: 'id',
  answers: {
    maritalStatus: 'married', dependents: 4, jobStatus: 'employee',
    income: 12_000_000, livingCosts: 7_500_000, debtPayment: 2_500_000, monthlySavings: 1_500_000,
    cash: 30_000_000, investments: 15_000_000, otherAssets: 350_000_000, debts: 140_000_000,
    healthInsurance: 'bpjs', hasLifeInsurance: false, lifeCoverage: 0,
  },
};
const now = new Date('2026-12-25T18:30:00Z'); // already the 26th in Jakarta
const save = () => saveHealthCheckLead(lead, computeHealthCheckResults(lead.answers), now);
const post = (body: unknown) =>
  POST(new Request('http://localhost/api/health-check-lead', { method: 'POST', body: JSON.stringify(body) }));


/** A tab that grows with each append. */
let rows: (string | number)[][];
const past = (n: number, email: string, day = '2026-12-26') => Array.from({ length: n }, () => [`${day} 00:10:00`, email]);
const fill = (...added: (string | number)[][]) => { rows = [[...HEALTH_CHECK_HEADERS], ...added]; };

beforeEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.stubEnv('GOOGLE_SHEET_ID', 'main');
  vi.stubEnv('GOOGLE_HEALTH_CHECK_SHEET_ID', '');
  fill();
  readSheetValues.mockImplementation(async (_id, range: string) =>
    range.endsWith('!1:1') ? rows.slice(0, 1) : rows.map((row) => row.slice(0, 2)));
  appendSheetRow.mockImplementation(async (_id, _range, row) => {
    rows.push(row);
    return `'Health Check Results'!A${rows.length}:AK${rows.length}`;
  });
  sendMail.mockResolvedValue(true);
});

describe('saveHealthCheckLead', () => {
  it('saves contact, every answer and the result as plain text', async () => {
    expect(await save()).toEqual({ status: 'saved', row: 2, mayEmail: true });
    const [id, , row, mode] = appendSheetRow.mock.calls[0];
    expect(id).toBe('main');
    expect(mode).toBe('RAW');
    expect(row).toHaveLength(HEALTH_CHECK_HEADERS.length);
    const cell = (header: (typeof HEALTH_CHECK_HEADERS)[number]) => row[HEALTH_CHECK_HEADERS.indexOf(header)];
    expect(cell('Waktu (WIB)')).toBe('2026-12-26 01:30:00');
    expect(cell('WhatsApp')).toBe('0812 3456 789');
    expect(cell('Penghasilan/bln')).toBe(12_000_000);
    expect(cell('Total utang')).toBe(140_000_000);
    expect(cell('Tanggungan')).toBe('4+');
    expect(cell('Skor')).toBe(58);
    expect(cell('Rasio tabungan (%)')).toBe(12.5);
    expect(cell('Status proteksi')).toBe('Perlu dibenahi');
    expect(cell('Email laporan')).toBe('Belum terkirim');
  });

  it('writes the headers first in an empty tab', async () => {
    rows = [];
    await save();
    expect(appendSheetRow.mock.calls[0][2]).toEqual([...HEALTH_CHECK_HEADERS]);
    expect(appendSheetRow).toHaveBeenCalledTimes(2);
  });

  it('adds the email header to a tab made before that column', async () => {
    rows = [HEALTH_CHECK_HEADERS.slice(0, -1)];
    await save();
    expect(updateSheetRange.mock.calls).toEqual([['main', 'Health Check Results!AK1', [['Email laporan']]]]);
  });

  it('stops emailing before it stops saving', async () => {
    fill(...past(DAILY_EMAIL_LIMIT - 1, 'other@example.com'));
    expect(await save()).toMatchObject({ status: 'saved', mayEmail: true });
    expect(await save()).toMatchObject({ status: 'saved', mayEmail: false });
    fill(...past(DAILY_EMAIL_LIMIT_PER_EMAIL, 'rina@example.com'));
    expect(await save()).toMatchObject({ status: 'saved', mayEmail: false });
  });

  it('keeps the email limit when many requests arrive together', async () => {
    fill(...past(DAILY_EMAIL_LIMIT - 2, 'other@example.com'));
    const results = computeHealthCheckResults(lead.answers);
    const all = await Promise.all(Array.from({ length: 20 }, (_, i) =>
      saveHealthCheckLead({ ...lead, contact: { ...lead.contact, email: `v${i}@example.com` } }, results, now)));
    expect(all.filter((r) => r.status === 'saved' && r.mayEmail)).toHaveLength(2);
  });

  it('still counts as saved when the limits cannot be checked', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const append = appendSheetRow.getMockImplementation()!;
    appendSheetRow.mockImplementation(async (...a) => {
      readSheetValues.mockRejectedValue(new Error('down'));
      return append(...a);
    });
    expect(await save()).toMatchObject({ status: 'saved', mayEmail: false });
  });

  it('uses the separate spreadsheet when there is one', async () => {
    vi.stubEnv('GOOGLE_HEALTH_CHECK_SHEET_ID', 'private');
    await save();
    expect(appendSheetRow.mock.calls[0][0]).toBe('private');
  });

  it('stops at the daily limits, counted per Jakarta day', async () => {
    fill(...past(DAILY_LIMIT_PER_EMAIL, 'rina@example.com'));
    expect(await save()).toEqual({ status: 'limited' });
    fill(...past(DAILY_LIMIT, 'other@example.com'));
    expect(await save()).toEqual({ status: 'limited' });
    expect(appendSheetRow).not.toHaveBeenCalled();
    fill(...past(DAILY_LIMIT, 'rina@example.com', '2026-12-25'));
    expect(await save()).toMatchObject({ status: 'saved', mayEmail: true });
  });
});

describe('POST /api/health-check-lead', () => {
  it('saves the lead, emails the report and returns it', async () => {
    const response = await post(lead);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.emailed).toBe(true);
    expect(Buffer.from(body.pdf, 'base64').subarray(0, 5).toString()).toBe('%PDF-');

    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe('rina@example.com');
    expect(mail.attachments[0]).toMatchObject({ filename: 'laporan-kesehatan-keuangan.pdf', contentType: 'application/pdf' });
    expect(mail.attachments[0].content.toString('base64')).toBe(body.pdf);
    expect(updateSheetRange.mock.calls).toEqual([['main', 'Health Check Results!AK2', [['Terkirim']]]]);
  });

  it('puts nothing the visitor typed in the email text', async () => {
    await post({ ...lead, contact: { ...lead.contact, name: 'Menang hadiah di example.net' } });
    const { subject, text, html } = sendMail.mock.calls[0][0];
    expect(subject + text + html).not.toMatch(/hadiah|example\.net/);
  });

  it('still returns the report when the email fails', async () => {
    sendMail.mockResolvedValue(false);
    const body = await (await post(lead)).json();
    expect(body).toMatchObject({ emailed: false, pdf: expect.any(String) });
    expect(updateSheetRange).not.toHaveBeenCalled();
  });

  it('does not email past the limit, but returns the report', async () => {
    vi.useFakeTimers({ now, toFake: ['Date'] });
    fill(...past(DAILY_EMAIL_LIMIT, 'other@example.com'));
    const body = await (await post(lead)).json();
    vi.useRealTimers();
    expect(sendMail).not.toHaveBeenCalled();
    expect(body).toMatchObject({ emailed: false, pdf: expect.any(String) });
  });

  it('keeps the lead when the report cannot be made', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(report, 'renderHealthCheckReport').mockRejectedValue(new Error('no font'));
    const response = await post(lead);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ emailed: false, pdf: null });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('refuses to store anything without consent', async () => {
    expect((await post({ ...lead, consent: false })).status).toBe(400);
    expect(appendSheetRow).not.toHaveBeenCalled();
  });

  it('ignores bots that fill the hidden field', async () => {
    expect((await post({ ...lead, website: 'http://spam' })).status).toBe(200);
    expect(appendSheetRow).not.toHaveBeenCalled();
  });

  it('reports a failed save and keeps the visitor’s details out of the log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    appendSheetRow.mockRejectedValue(new Error('Google Sheets append failed (503)'));
    expect((await post(lead)).status).toBe(502);
    expect(sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls)).not.toContain('rina');
  });
});

describe('printableName', () => {
  it('keeps names and drops anything that looks like a message or link', () => {
    for (const name of ['Rina', 'Aditya V. Cleverina', "Siti Nur'aini", 'José']) expect(report.printableName(name)).toBe(name);
    for (const name of ['klik judi.com', 'http://x', 'a@b', 'Рина', 'Menang 100 juta', '😀 Rina', 'a'.repeat(61)]) {
      expect(report.printableName(name)).toBeNull();
    }
  });
});
