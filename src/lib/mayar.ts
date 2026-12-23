import 'server-only';
import { RETURNED_PARAM } from './konsultasi-payment-window';

// Thin client for the Mayar Headless API v2 (https://docs.mayar.id/api-reference-v2/introduction).
// Sandbox base URL: https://api.mayar.club/hl/v2 — select via MAYAR_BASE_URL.
const DEFAULT_BASE_URL = 'https://api.mayar.id/hl/v2';

type MayarEnvelope<T> = { statusCode: number; messages: string; data: T };

export type MayarInvoice = {
  id: string;
  transactionId?: string;
  /** Create endpoint: full hosted payment URL. Detail/list endpoints: bare slug. */
  link?: string;
  /** Detail endpoint: full hosted payment URL (the `link` there is only a slug). */
  paymentUrl?: string;
  /** Present on the detail endpoint: 'paid' | 'unpaid' | 'closed'. */
  status?: string;
};

const ABSOLUTE_URL = /^https?:\/\//;

/**
 * Customer-facing hosted payment URL for an invoice, or null. Mayar's create
 * response puts the full URL in `link`, but detail/list responses return only
 * a slug there and carry the full URL in `paymentUrl` — normalize here so a
 * bare slug is never handed to the UI (it would render as a broken relative
 * href on our own domain).
 */
export function invoiceUrl(invoice: MayarInvoice): string | null {
  if (invoice.paymentUrl && ABSOLUTE_URL.test(invoice.paymentUrl)) return invoice.paymentUrl;
  if (invoice.link && ABSOLUTE_URL.test(invoice.link)) return invoice.link;
  return null;
}

export function isMayarConfigured(): boolean {
  return Boolean(process.env.MAYAR_API_KEY);
}

class MayarError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function mayarFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const key = process.env.MAYAR_API_KEY;
  if (!key) throw new Error('MAYAR_API_KEY not configured');
  const base = (process.env.MAYAR_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  const body = (await res.json().catch(() => null)) as MayarEnvelope<T> | null;
  if (!res.ok || !body) {
    throw new MayarError(
      `Mayar ${path} failed (${res.status}): ${body?.messages ?? 'no response body'}`,
      res.status,
    );
  }
  return body.data;
}

export type CreateInvoiceInput = {
  bookingId: string;
  name: string;
  email: string;
  mobile: string;
  /** Stable service label recorded to the sheet, e.g. 'Konsultasi Keuangan — Paket Starter'. */
  serviceLabel: string;
  /** IDR. */
  amount: number;
  expiredAt: Date;
  /** Public status-page URL — where Mayar returns the customer, and printed on the invoice. */
  statusUrl: string;
};

export async function createInvoice(input: CreateInvoiceInput): Promise<MayarInvoice> {
  const payload = {
    name: input.name,
    email: input.email,
    mobile: input.mobile || '-',
    items: [{ quantity: 1, rate: input.amount, description: input.serviceLabel }],
    description: `${input.bookingId} — ${input.serviceLabel}\nCek status booking: ${input.statusUrl}`,
    expiredAt: input.expiredAt.toISOString(),
    extraData: { bookingId: input.bookingId },
  };
  const create = (body: object) =>
    mayarFetch<MayarInvoice>('/invoices/create', { method: 'POST', body: JSON.stringify(body) });

  try {
    return await create({ ...payload, redirectUrl: `${input.statusUrl}?${RETURNED_PARAM}=1` });
  } catch (error) {
    // Mayar answers 400 where it can't store a redirectUrl. Being payable matters
    // more than the automatic return, so try once more without it. A 400 created
    // nothing, so this can't leave a duplicate invoice.
    if (!(error instanceof MayarError) || error.status !== 400) throw error;
    console.error('Mayar refused the invoice; retrying without redirectUrl:', error);
    return create(payload);
  }
}

export async function getInvoice(id: string): Promise<MayarInvoice> {
  return mayarFetch<MayarInvoice>(`/invoices/${encodeURIComponent(id)}`);
}
