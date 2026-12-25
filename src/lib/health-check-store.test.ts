import { beforeEach, describe, expect, it, vi } from 'vitest';

const readSheetValues = vi.fn();
const appendSheetRow = vi.fn();
const ensureSheetTab = vi.fn();
vi.mock('./google-sheets', () => ({
  readSheetValues: (...a: unknown[]) => readSheetValues(...a),
  appendSheetRow: (...a: unknown[]) => appendSheetRow(...a),
  ensureSheetTab: (...a: unknown[]) => ensureSheetTab(...a),
}));

import { computeHealthCheckResults } from '@/app/financial-health-check/lib/calculations';
import type { Lead } from '@/app/financial-health-check/lib/schema';
import { POST } from '@/app/api/health-check-lead/route';
import { DAILY_LIMIT, DAILY_LIMIT_PER_EMAIL, HEALTH_CHECK_HEADERS, saveHealthCheckLead } from './health-check-store';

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

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('GOOGLE_SHEET_ID', 'main');
  vi.stubEnv('GOOGLE_HEALTH_CHECK_SHEET_ID', '');
  readSheetValues.mockResolvedValue([['Waktu', 'Email']]);
});

describe('saveHealthCheckLead', () => {
  it('saves contact, every answer and the result as plain text', async () => {
    expect(await save()).toBe('saved');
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
  });

  it('writes the headers first in an empty tab', async () => {
    readSheetValues.mockResolvedValue([]);
    await save();
    expect(appendSheetRow.mock.calls[0][2]).toEqual([...HEALTH_CHECK_HEADERS]);
    expect(appendSheetRow).toHaveBeenCalledTimes(2);
  });

  it('uses the separate spreadsheet when there is one', async () => {
    vi.stubEnv('GOOGLE_HEALTH_CHECK_SHEET_ID', 'private');
    await save();
    expect(appendSheetRow.mock.calls[0][0]).toBe('private');
  });

  it('stops at the daily limits, counted per Jakarta day', async () => {
    const rows = (n: number, email: string, day = '2026-12-26') => Array.from({ length: n }, () => [`${day} 00:10:00`, email]);
    readSheetValues.mockResolvedValue(rows(DAILY_LIMIT_PER_EMAIL, 'rina@example.com'));
    expect(await save()).toBe('limited');
    readSheetValues.mockResolvedValue(rows(DAILY_LIMIT, 'other@example.com'));
    expect(await save()).toBe('limited');
    expect(appendSheetRow).not.toHaveBeenCalled();
    readSheetValues.mockResolvedValue(rows(DAILY_LIMIT, 'rina@example.com', '2026-12-25'));
    expect(await save()).toBe('saved');
  });
});

describe('POST /api/health-check-lead', () => {
  it('saves a valid lead', async () => {
    expect((await post(lead)).status).toBe(200);
    expect(appendSheetRow).toHaveBeenCalledOnce();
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
    expect(JSON.stringify(log.mock.calls)).not.toContain('rina');
  });
});
