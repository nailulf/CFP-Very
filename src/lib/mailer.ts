// src/lib/mailer.ts
import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { canContactCustomers } from './customer-contact';

/**
 * Outbound transactional mail over Gmail SMTP, using the app password already
 * provisioned as GMAIL_USER / GMAIL_APP_PASSWORD.
 *
 * Every send is best-effort — exactly like createBookingEvent and the Mayar
 * invoice call — so a mail outage can never fail a booking or a webhook. The
 * caller gets a boolean and decides what to do with it.
 */

export type MailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Where replies go, when not to the sending account. */
  replyTo?: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
};

const FROM_NAME = process.env.MAIL_FROM_NAME || 'Teman Tumbuh';

let cached: Transporter | null = null;

/** False outside production too, so callers never take the send-once claim there. */
export function isMailerConfigured(): boolean {
  return canContactCustomers() && Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function transporter(): Transporter {
  // Gmail closes idle SMTP connections, but nodemailer's pool reconnects on
  // demand; reusing one transporter avoids a TLS handshake per send on a warm
  // serverless instance.
  if (cached) return cached;
  cached = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
    // The defaults wait for minutes, while a visitor is watching a button.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return cached;
}

/**
 * Send one transactional email. Returns false (never throws) when the mailer
 * isn't configured or SMTP rejects the message.
 */
export async function sendMail(input: MailInput): Promise<boolean> {
  if (!isMailerConfigured()) return false;
  if (!input.to) return false;

  try {
    await transporter().sendMail({
      from: `"${FROM_NAME}" <${process.env.GMAIL_USER}>`,
      to: input.to,
      replyTo: input.replyTo,
      subject: input.subject,
      text: input.text,
      html: input.html,
      attachments: input.attachments,
    });
    return true;
  } catch (error) {
    // Codes only: the full error can hold the recipient's address.
    const { code, responseCode, command } = error as { code?: string; responseCode?: number; command?: string };
    console.error(`sendMail failed for "${input.subject}":`, { code, responseCode, command });
    return false;
  }
}
