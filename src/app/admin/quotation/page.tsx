import { redirect } from 'next/navigation';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { listQuotations } from '@/lib/quotation-store';
import { totals } from '@/lib/quotation/document';
import { formatDate, formatRupiah } from '@/lib/quotation/format';
import { QuotationList, type QuotationSummary } from './QuotationList';

export const dynamic = 'force-dynamic';

export default async function QuotationListPage() {
  const session = await getInvoiceSession();
  if (!session) redirect('/admin/login?next=/admin/quotation');

  let quotations: QuotationSummary[] = [];
  let loadError: string | null = null;
  try {
    quotations = (await listQuotations()).map(({ id, status, data }) => ({
      id,
      status,
      number: data.number,
      company: data.company,
      program: data.programName,
      eventDate: formatDate(data.eventDate),
      total: formatRupiah(totals(data).price),
    }));
  } catch (error) {
    console.error('Quotation list error:', error);
    loadError = 'Gagal memuat daftar quotation dari spreadsheet. Muat ulang halaman ini.';
  }

  return <QuotationList initialQuotations={quotations} loadError={loadError} />;
}
