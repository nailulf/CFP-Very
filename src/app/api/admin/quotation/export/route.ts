import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { checkQuotation, exportFileName } from '@/lib/quotation/document';
import { renderQuotationDocx } from '@/lib/quotation/docx';
import { renderQuotationPdf } from '@/lib/quotation/pdf';
import { quotationSchema } from '@/lib/quotation/schema';

const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

const schema = z.object({ format: z.enum(['pdf', 'docx']), data: quotationSchema });

const TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

/** Renders the posted form as a file, so a quotation can be downloaded without saving. */
export async function POST(request: Request) {
  const session = await getInvoiceSession();
  if (!session) return fail('Sesi berakhir. Silakan masuk kembali.', 401);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Data quotation tidak valid.', 400);
  const { format, data } = parsed.data;
  const { errors } = checkQuotation(data);
  if (errors.length > 0) return fail(errors.join(' '), 400);

  try {
    const file = await (format === 'pdf' ? renderQuotationPdf(data) : renderQuotationDocx(data));
    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': TYPES[format],
        'Content-Disposition': `attachment; filename="${exportFileName(data, format)}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Quotation export error:', error);
    return fail('Gagal membuat file. Coba lagi.', 500);
  }
}
