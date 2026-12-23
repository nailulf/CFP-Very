import { notFound, redirect } from 'next/navigation';
import { getInvoiceSession } from '@/lib/invoice-auth';
import { getQuotation } from '@/lib/quotation-store';
import { PAYMENT_OPTIONS } from '../payment-options';
import { QuotationEditor } from '../QuotationEditor';

export const dynamic = 'force-dynamic';

export default async function EditQuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getInvoiceSession();
  if (!session) redirect(`/admin/login?next=/admin/quotation/${encodeURIComponent(id)}`);

  const quotation = await getQuotation(id);
  if (!quotation) notFound();

  return (
    <QuotationEditor
      initialData={quotation.data}
      initialId={quotation.id}
      initialStatus={quotation.status}
      paymentOptions={PAYMENT_OPTIONS}
    />
  );
}
