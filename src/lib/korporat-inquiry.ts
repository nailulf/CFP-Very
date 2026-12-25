import { translations } from './translations';

/**
 * The corporate training request from /korporat. It asks only for what the
 * quotation editor (/admin/quotation) needs: company, PIC, participants,
 * format, timing, duration and topics.
 *
 * The WhatsApp message and the email carry the same lines, always in
 * Indonesian, because the reader is the Teman Tumbuh team.
 */
export type KorporatInquiry = {
  company: string;
  picName: string;
  picRole: string;
  email: string;
  participants: string;
  format: string;
  location: string;
  timing: string;
  duration: string;
  topics: string[];
  notes: string;
};

export const EMPTY_INQUIRY: KorporatInquiry = {
  company: '', picName: '', picRole: '', email: '', participants: '', format: '',
  location: '', timing: '', duration: '', topics: [], notes: '',
};

const REQUIRED = ['company', 'picName', 'email', 'participants', 'format'] as const;
export type RequiredField = (typeof REQUIRED)[number];

const isValid: Record<RequiredField, (q: KorporatInquiry) => boolean> = {
  company: (q) => q.company.trim().length >= 2,
  picName: (q) => q.picName.trim().length >= 2,
  email: (q) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.email.trim()),
  participants: (q) => /^[1-9]\d{0,4}$/.test(q.participants.trim()),
  format: (q) => q.format !== '',
};

/** The required fields still missing or wrong, in form order. */
export function invalidFields(q: KorporatInquiry): RequiredField[] {
  return REQUIRED.filter((key) => !isValid[key](q));
}

const labelOf = (options: { id: string; label: string }[], id: string) =>
  options.find((o) => o.id === id)?.label ?? '';

/** Label and value pairs, leaving out what the company did not fill in. */
export function inquiryRows(q: KorporatInquiry): [label: string, value: string][] {
  const o = translations.id.korporat.inquiry.options;
  const rows: [string, string][] = [
    ['Perusahaan', q.company],
    ['PIC', [q.picName.trim(), q.picRole.trim()].filter(Boolean).join(', ')],
    ['Email', q.email],
    ['Jumlah peserta', q.participants.trim() && `${q.participants.trim()} orang`],
    ['Format', labelOf(o.format, q.format)],
    ['Lokasi', q.location],
    ['Rencana waktu', q.timing],
    ['Durasi', labelOf(o.duration, q.duration)],
    ['Topik', q.topics.map((id) => labelOf(o.topics, id)).filter(Boolean).join(', ')],
    ['Catatan', q.notes],
  ];
  return rows.map(([l, v]): [string, string] => [l, v.trim()]).filter(([, v]) => v !== '');
}

const WHATSAPP_NUMBER = '6281806484635';

export function inquiryWhatsAppUrl(q: KorporatInquiry): string {
  const lines = inquiryRows(q).map(([label, value]) => `*${label}:* ${value}`);
  const text = ['Halo Teman Tumbuh, saya ingin meminta penawaran training keuangan karyawan.', '', ...lines].join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
