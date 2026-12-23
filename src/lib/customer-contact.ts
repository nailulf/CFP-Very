import 'server-only';

/**
 * May this process email customers or send them calendar invites?
 *
 * Local dev shares one GOOGLE_SHEET_ID with production, so without this guard
 * running `next dev` against a real booking emails that customer and takes the
 * column-Q send-once lock, silencing production for that booking. Off outside
 * production unless ALLOW_CUSTOMER_CONTACT=true is set deliberately.
 */
export function canContactCustomers(): boolean {
  return process.env.NODE_ENV === 'production' || process.env.ALLOW_CUSTOMER_CONTACT === 'true';
}
