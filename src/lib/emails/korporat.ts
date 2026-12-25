import { inquiryRows, type KorporatInquiry } from '../korporat-inquiry';
import { escapeHtml, type EmailContent } from './konsultasi';

/** Sent to the Teman Tumbuh inbox when a company asks for a quotation by email. */
export function korporatInquiryEmail(q: KorporatInquiry): EmailContent {
  const rows = inquiryRows(q);
  const cell = 'padding:8px 12px;border-bottom:1px solid #E0EBF5;vertical-align:top;font-size:15px;line-height:1.5';
  return {
    subject: `Permintaan penawaran training: ${q.company.trim()} (${q.participants.trim()} peserta)`,
    text: [
      'Permintaan penawaran training dari temantumbuh.com/korporat',
      '',
      ...rows.map(([label, value]) => `${label}: ${value}`),
      '',
      'Balas email ini untuk menghubungi PIC.',
    ].join('\n'),
    html: `<div style="font-family:Arial,sans-serif;color:#1A1918;max-width:600px">
<h1 style="font-size:20px;color:#153A56;margin:0 0 16px">Permintaan penawaran training</h1>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="${cell};color:#666666;width:140px">${label}</td><td style="${cell};font-weight:600">${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`,
  )
  .join('\n')}
</table>
<p style="font-size:14px;color:#666666;margin:16px 0 0">Balas email ini untuk menghubungi PIC.</p>
</div>`,
  };
}
