import type { QuotationStatus } from '@/lib/quotation/schema';

const STYLES: Record<QuotationStatus, string> = {
  Draft: 'bg-[#FFF8E1] text-[#D97706]',
  Final: 'bg-[#E8F5EE] text-[#1B7A3F]',
};

export function StatusBadge({ status }: { status: QuotationStatus }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STYLES[status]}`}>
      {status}
    </span>
  );
}
