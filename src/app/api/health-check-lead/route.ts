import { NextResponse } from 'next/server';
import { computeHealthCheckResults } from '@/app/financial-health-check/lib/calculations';
import { leadSchema, type LeadResponse } from '@/app/financial-health-check/lib/schema';
import { STRINGS } from '@/app/financial-health-check/lib/strings';
import { healthCheckReportEmail } from '@/lib/emails/health-check';
import { renderHealthCheckReport } from '@/lib/health-check-report';
import { markReportEmailed, saveHealthCheckLead, type SaveResult } from '@/lib/health-check-store';
import { sendMail } from '@/lib/mailer';
import { getStartingPrice } from '@/lib/settings-store';

const MAX_BODY_CHARS = 5_000;

export async function POST(request: Request) {
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) return NextResponse.json({ code: 'invalid' }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ code: 'invalid' }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ code: 'invalid' }, { status: 400 });
  // Answer a bot as if it worked, so it has nothing to adapt to.
  if (parsed.data.website) return NextResponse.json({ emailed: false, pdf: null } satisfies LeadResponse);

  const lead = parsed.data;
  const results = computeHealthCheckResults(lead.answers);
  let saved: SaveResult;
  try {
    saved = await saveHealthCheckLead(lead, results);
  } catch (error) {
    // The visitor's details stay out of the log.
    console.error('Health check lead was not saved:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ code: 'unavailable' }, { status: 502 });
  }
  if (saved.status === 'limited') return NextResponse.json({ code: 'limited' }, { status: 429 });

  // The lead is safe now. A problem with the report or the email must not look like a failed save.
  let pdf: Buffer;
  try {
    pdf = await renderHealthCheckReport({ lead, results, startingPrice: await getStartingPrice() });
  } catch (error) {
    console.error('Health check report was not made:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ emailed: false, pdf: null } satisfies LeadResponse);
  }

  const emailed = saved.mayEmail && await sendMail({
    to: lead.contact.email,
    ...healthCheckReportEmail(lead.lang),
    attachments: [{ filename: STRINGS[lead.lang].report.filename, content: pdf, contentType: 'application/pdf' }],
  });
  if (emailed && saved.row) await markReportEmailed(saved.row);
  return NextResponse.json({ emailed, pdf: pdf.toString('base64') } satisfies LeadResponse);
}
