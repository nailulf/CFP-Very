# Mayar.id Setup — Konsultasi Payments

## Environment variables (.env.local / Vercel)

| Var | Value |
|---|---|
| `MAYAR_API_KEY` | Mayar dashboard → API Keys → generate a **Read & Write** key. Sandbox (web.mayar.io) and production (mayar.id) use **separate keys**. |
| `MAYAR_BASE_URL` | Development: `https://api.mayar.io/hl/v2` · Production: `https://api.mayar.id/hl/v2` |
| `MAYAR_WEBHOOK_TOKEN` | Long random string, e.g. `openssl rand -hex 32`. Shared secret in the webhook URL. |
| `MAYAR_PUBLIC_ORIGIN` | Optional. Public site origin (e.g. `https://yourdomain.com`) used for the status link shown on invoices; falls back to the request origin. Set it in production so preview/deployment URLs never leak onto invoices. |

## Mayar dashboard steps (manual, once per environment)

1. Generate the API key (above).
2. Register the webhook: **Integration → Webhook** →
   `https://<domain>/api/konsultasi/payment/webhook?token=<MAYAR_WEBHOOK_TOKEN>`
3. Decide the fee-bearing setting (admin/channel fee borne by customer vs merchant)
   under payment/checkout settings.
4. Use **Test URL Hook** on the webhook page to send a test event and confirm a
   200 response in the deployment logs.

> Note: the webhook token rides in the URL, so it appears in Mayar's logs and any proxy access logs. Rotating `MAYAR_WEBHOOK_TOKEN` (env + re-registering the webhook URL) is the revocation mechanism.

## Embedded checkout

Pressing "Bayar" opens the booking's status page with Mayar's payment page (the
invoice `link`) in an overlay on top. Rules worth keeping:

- Mayar documents no embed option or return link for invoices. Send only the fields on
  its [Create Invoice](https://docs.mayar.id/api-reference-v2/invoice/create.md) page.
- Closing the overlay is not proof of payment. A booking is paid only when the invoice
  **and** one of its transactions say `paid`; the webhook just prompts that check.
- "Buka halaman Mayar" in the overlay opens the same link in the full tab, for browsers
  or payment methods that refuse to run inside a frame.
- The site sets no Content-Security-Policy. If you add one, allow the host of the
  invoice `link` in `frame-src`.
- Each booking has one fixed Google Calendar event id, so repeated notifications can't
  create a second event. The confirmation email relies on the sheet's column-Q claim,
  which can't fully rule out a duplicate if two notifications land in the same moment.

## Calendar invites (separate from Mayar)

The Meet invite is created after payment, and needs **two** Google identities to
agree about one calendar — they fail differently and both fail silently:

| Identity | Does | Needs on `GOOGLE_CALENDAR_ID` |
|---|---|---|
| `GOOGLE_OAUTH_REFRESH_TOKEN` | `events.insert` + Meet link | **writer** ("Make changes to events") |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | free/busy for slot availability | **read** |

Point `GOOGLE_CALENDAR_ID` at a dedicated calendar shared with both. Verify with:

```
node scripts/check-calendar-config.mjs                 # local
vercel env pull .env.production --environment=production
node scripts/check-calendar-config.mjs .env.production # production
```

`404` = the OAuth token is for a different Google account than the calendar.
`403` = that account has the calendar as a reader, not a writer. A free/busy
failure stops bookings: the booking page still shows slots, but submitting one is
refused with a 503 ("Jadwal belum bisa dicek") rather than risking a double-booking.
Look for `Konsultasi booking refused` in the logs.

### Blocking times from more calendars

`GOOGLE_EXTRA_CALENDAR_IDS` (optional, comma-separated) lists further calendars whose
"Busy" events hide booking times. They are only read; bookings still go to
`GOOGLE_CALENDAR_ID`. Share each one with `GOOGLE_SERVICE_ACCOUNT_EMAIL` as "See only
free/busy (hide details)" **before** adding it: one unreadable calendar refuses every
booking. Try it on the Preview environment first, and redeploy after changing it.

> Production and local env are configured independently here but share one
> `GOOGLE_SHEET_ID`. So that `next dev` can't touch real customers, emails and
> calendar invites are off outside production builds. To test them locally, set
> `ALLOW_CUSTOMER_CONTACT=true` **and** point `GOOGLE_SHEET_ID` at a test sheet.
> Everything else still writes to the shared sheet: bookings you create locally
> appear in it, and `next build && next start` counts as production.

## Go-live checklist

1. Deploy with sandbox values; run a full booking → sandbox payment → sheet flips
   to `paid` → Calendar event created → status page shows the Meet link.
2. Negative paths: let an invoice expire (slot released ≤ 1h), hit the webhook with a
   wrong token (404), book while `MAYAR_API_KEY` is unset (status page self-heals).
3. Swap `MAYAR_BASE_URL` + production API key, register the production webhook.
4. Live test with the cheapest package, then refund it from the Mayar dashboard and
   mark the booking `refunded` in the admin dashboard.
