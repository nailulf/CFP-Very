import { beforeEach, describe, expect, it, vi } from 'vitest';
import { inquiryWhatsAppUrl, invalidFields, EMPTY_INQUIRY, type KorporatInquiry } from '@/lib/korporat-inquiry';

const sendMail = vi.fn();
vi.mock('@/lib/mailer', () => ({ sendMail: (...a: unknown[]) => sendMail(...a) }));

import { POST } from './route';

const INQUIRY: KorporatInquiry = {
  company: 'PT Maju & Jaya',
  picName: 'Sari',
  picRole: 'HR Manager',
  email: 'sari@example.com',
  participants: '40',
  format: 'offline',
  location: 'Jakarta',
  timing: 'Februari 2027',
  duration: '90',
  topics: ['salary', 'debt'],
  notes: 'Shift pagi\nBanyak karyawan baru',
};

const post = (body: unknown) =>
  POST(new Request('https://x.test/api/korporat/inquiry', { method: 'POST', body: JSON.stringify(body) }));

beforeEach(() => {
  sendMail.mockReset().mockResolvedValue(true);
});

describe('POST /api/korporat/inquiry', () => {
  it('emails the inbox, with replies going to the PIC', async () => {
    const res = await post(INQUIRY);
    expect(res.status).toBe(200);
    const mail = sendMail.mock.calls[0][0];
    expect(mail.replyTo).toBe('sari@example.com');
    expect(mail.to).not.toBe('sari@example.com');
    expect(mail.subject).toContain('PT Maju & Jaya (40 peserta)');
    expect(mail.text).toContain('PIC: Sari, HR Manager');
    expect(mail.html).toContain('PT Maju &amp; Jaya');
    expect(mail.html).toContain('Shift pagi<br>Banyak karyawan baru');
  });

  it.each([
    ['a missing company', { company: '' }],
    ['a bad email', { email: 'sari' }],
    ['zero participants', { participants: '0' }],
    ['an unknown format', { format: 'telepati' }],
    ['a line break in the company name', { company: 'PT A\nBcc: x@y.z' }],
  ])('rejects %s', async (_name, change) => {
    expect((await post({ ...INQUIRY, ...change })).status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('drops submissions that fill in the hidden field', async () => {
    expect((await post({ ...INQUIRY, website: 'spam' })).status).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('reports a failed send', async () => {
    sendMail.mockResolvedValue(false);
    expect((await post(INQUIRY)).status).toBe(502);
  });
});

describe('korporat inquiry', () => {
  it('writes the same details into the WhatsApp message and skips empty ones', () => {
    const text = new URL(inquiryWhatsAppUrl({ ...INQUIRY, location: '' })).searchParams.get('text');
    expect(text).toContain('*Perusahaan:* PT Maju & Jaya');
    expect(text).toContain('*Jumlah peserta:* 40 orang');
    expect(text).not.toContain('Lokasi');
  });

  it('lists required fields in form order', () => {
    expect(invalidFields(EMPTY_INQUIRY)).toEqual(['company', 'picName', 'email', 'participants', 'format']);
    expect(invalidFields(INQUIRY)).toEqual([]);
  });
});
