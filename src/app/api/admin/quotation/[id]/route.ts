import { NextResponse } from 'next/server';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { deleteQuotation } from '@/lib/quotation-store';

const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getInvoiceSession();
  if (!session) return fail('Sesi berakhir. Silakan masuk kembali.', 401);
  const { id } = await params;
  try {
    if (!(await deleteQuotation(id))) return fail('Quotation tidak ditemukan.', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Quotation delete error:', error);
    return fail('Gagal menghapus quotation. Coba lagi.', 500);
  }
}
