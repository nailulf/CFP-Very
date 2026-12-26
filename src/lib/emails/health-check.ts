import { STRINGS } from '@/app/financial-health-check/lib/strings';
import type { Lead } from '@/app/financial-health-check/lib/schema';
import { SITE_URL } from '../structured-data';
import { buttonHtml, layout, type EmailContent } from './konsultasi';

/**
 * Goes out with the PDF report. The text is fixed: the form is public and mails
 * any address typed into it, so nothing a visitor wrote may appear here.
 */
export function healthCheckReportEmail(lang: Lead['lang']): EmailContent {
  const { email: t, consult } = STRINGS[lang];
  const url = `${SITE_URL}/konsultasi/booking`;
  return {
    subject: t.subject,
    text: [t.heading, '', t.intro, '', t.reply, '', `${consult.cta}: ${url}`, '', t.footer, '', 'Teman Tumbuh'].join('\n'),
    html: layout({
      tagline: t.tagline,
      heading: t.heading,
      intro: t.intro,
      bodyHtml: `<p style="margin:0;color:#1A1918;font-size:15px;line-height:1.6;">${t.reply}</p>${buttonHtml(url, consult.cta)}`,
      footerNote: t.footer,
    }),
  };
}
