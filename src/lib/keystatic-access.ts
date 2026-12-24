import { getInvoiceSession } from './invoice-auth';

/**
 * The blog editor shares the admin login. Local development stays open, since
 * the editor writes to the files of whoever is running it.
 */
export async function canUseKeystatic(): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production') return true;
  return (await getInvoiceSession()) !== null;
}
