import { NextResponse } from 'next/server';
import { computeHealthCheckResults } from '@/app/financial-health-check/lib/calculations';
import { leadSchema } from '@/app/financial-health-check/lib/schema';
import { saveHealthCheckLead } from '@/lib/health-check-store';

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
  if (parsed.data.website) return NextResponse.json({ success: true });

  try {
    const results = computeHealthCheckResults(parsed.data.answers);
    const outcome = await saveHealthCheckLead(parsed.data, results);
    if (outcome === 'limited') return NextResponse.json({ code: 'limited' }, { status: 429 });
    return NextResponse.json({ success: true });
  } catch (error) {
    // The visitor's details stay out of the log.
    console.error('Health check lead was not saved:', error instanceof Error ? error.message : 'unknown error');
    return NextResponse.json({ code: 'unavailable' }, { status: 502 });
  }
}
