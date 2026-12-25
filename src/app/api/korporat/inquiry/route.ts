import { NextResponse } from 'next/server';
import { z } from 'zod';
import { korporatInquiryEmail } from '@/lib/emails/korporat';
import { sendMail } from '@/lib/mailer';
import { BRAND } from '@/lib/quotation/document';
import { translations } from '@/lib/translations';

const { format, duration, topics } = translations.id.korporat.inquiry.options;
const oneOf = (options: { id: string }[]) => z.string().refine((v) => options.some((o) => o.id === v));
/** One line only: these values also end up in the subject. */
const line = (max: number) => z.string().trim().max(max).regex(/^[^\r\n]*$/);

const schema = z.object({
  company: line(150).min(2),
  picName: line(100).min(2),
  picRole: line(100),
  email: z.string().trim().max(200).email(),
  participants: z.string().trim().regex(/^[1-9]\d{0,4}$/),
  format: oneOf(format),
  location: line(200),
  timing: line(200),
  duration: z.union([z.literal(''), oneOf(duration)]),
  topics: z.array(oneOf(topics)).max(topics.length),
  notes: z.string().trim().max(1000),
  /** Hidden from people, so only bots fill it in. */
  website: z.string().optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Invalid form data' }, { status: 400 });
  }

  const { website, ...inquiry } = parsed.data;
  if (website) return NextResponse.json({ success: true });

  const sent = await sendMail({
    to: BRAND.email,
    replyTo: inquiry.email,
    ...korporatInquiryEmail(inquiry),
  });
  if (!sent) {
    // The form then points the company to WhatsApp, so the request is not lost.
    return NextResponse.json({ success: false, message: 'Email not sent' }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
