import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { QuotationSaveError, saveQuotation } from '@/lib/quotation-store';
import { QUOTATION_STATUSES, quotationSchema } from '@/lib/quotation/schema';

const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

const schema = z.object({
  id: z.string().min(1).optional(),
  status: z.enum(QUOTATION_STATUSES),
  data: quotationSchema,
});

/** Creates a quotation, or updates it when `id` is given. */
export async function POST(request: Request) {
  const session = await getInvoiceSession();
  if (!session) return fail('Sesi berakhir. Silakan masuk kembali.', 401);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return fail(`Data tidak valid: ${parsed.error.issues[0]?.path.join('.') || 'isi kosong'}`, 400);
  }

  try {
    const id = await saveQuotation({ ...parsed.data, savedBy: session.email });
    if (!id) return fail('Quotation tidak ditemukan. Mungkin sudah dihapus.', 404);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    if (error instanceof QuotationSaveError) return fail(error.message, 409);
    console.error('Quotation save error:', error);
    return fail('Gagal menyimpan ke spreadsheet. Coba lagi.', 500);
  }
}
