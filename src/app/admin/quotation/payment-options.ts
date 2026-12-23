import 'server-only';
import { PAYMENT_ACCOUNTS } from '@/lib/invoice-payments';
import type { QuotationData } from '@/lib/quotation/schema';

export type PaymentOption = QuotationData['payment'];

/** The invoice tool's accounts, worded the way quotations print them ("BANK BNI"). */
export const PAYMENT_OPTIONS: PaymentOption[] = PAYMENT_ACCOUNTS.map((a) => ({
  bank: a.label.replace(/^Rekening /, 'BANK '),
  number: a.accountNumber,
  holder: a.accountName,
}));
