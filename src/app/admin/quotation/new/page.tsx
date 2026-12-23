import { notFound, redirect } from 'next/navigation';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { listQuotations, type StoredQuotation } from '@/lib/quotation-store';
import { nextQuotationNumber, todayInJakarta } from '@/lib/quotation/format';
import { createQuotation } from '@/lib/quotation/template';
import { PAYMENT_OPTIONS } from '../payment-options';
import { QuotationEditor } from '../QuotationEditor';

export const dynamic = 'force-dynamic';

export default async function NewQuotationPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const session = await getInvoiceSession();
  if (!session) redirect('/admin/login?next=/admin/quotation/new');

  const { from } = await searchParams;
  let stored: StoredQuotation[] = [];
  let notice: string | null = null;
  try {
    stored = await listQuotations();
  } catch (error) {
    if (from) throw error;
    console.error('Quotation numbering error:', error);
    notice = 'Daftar quotation tidak dapat dibaca. Periksa kembali nomor quotation sebelum dikirim.';
  }

  const date = todayInJakarta();
  const number = nextQuotationNumber(date, stored.map((q) => q.data.number));
  let data = createQuotation({ number, date, payment: PAYMENT_OPTIONS[0] });
  if (from) {
    const source = stored.find((q) => q.id === from);
    if (!source) notFound();
    // A copy is a new offer: it gets its own number and dates.
    data = { ...source.data, number, date, confirmBy: '', eventDate: '' };
  }

  return <QuotationEditor initialData={data} paymentOptions={PAYMENT_OPTIONS} notice={notice} />;
}
