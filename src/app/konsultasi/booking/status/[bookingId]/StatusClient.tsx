'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { twMerge } from 'tailwind-merge';
import { CalendarPlus, Check, CircleAlert, Clock, Loader2 } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';
import { formatIDR } from '@/lib/konsultasi-packages';
import {
  BookingSteps, Heading, SummaryList, TotalRow,
  card, outlineButton, payButton, primaryButton, textLink,
} from '../../BookingUI';
import { googleCalendarUrl, minutesLeft, pollDelay } from '../../lib/payment-view';

type StatusPayload = {
  success: boolean;
  status: string;
  paymentUrl: string | null;
  meetLink: string | null;
  service: string;
  date: string | null;
  time: string | null;
  amount: string;
  deadline: string | null;
};

type Props = {
  bookingId: string;
  whatsappUrl: string;
  /** Mayar has just sent the customer back. */
  returned: boolean;
  durationMinutes: number;
};

/** How long to say "checking" after Mayar's return before offering to pay again. */
const CHECKING_MS = 60_000;

export default function StatusClient({ bookingId, whatsappUrl, returned, durationMinutes }: Props) {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking;
  const [data, setData] = useState<StatusPayload | null>(null);
  const [problem, setProblem] = useState<'notFound' | 'loadError' | null>(null);
  const [busy, setBusy] = useState(true);
  const [justReturned, setJustReturned] = useState(returned);
  // When the status was last read; also drives the countdown between checks.
  const [checkedAt, setCheckedAt] = useState(0);
  const [now, setNow] = useState(0);
  const checks = useRef(0);
  const inFlight = useRef(false);

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const res = await fetch(`/api/konsultasi/payment/status/${bookingId}`, { cache: 'no-store' });
      if (res.status === 400 || res.status === 404) {
        setData(null);
        setProblem('notFound');
        return;
      }
      const json = (await res.json()) as StatusPayload;
      if (!res.ok || !json.success) throw new Error();
      setData(json);
      setProblem(null);
      setCheckedAt(Date.now());
      setNow(Date.now());
    } catch {
      setProblem('loadError'); // keep whatever is already on screen
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, [bookingId]);

  useEffect(() => {
    load();
  }, [load]);

  const status = data?.status;
  const pending = status === 'pending_payment';
  // The invite is created moments after the payment; keep looking until it shows.
  const awaitingInvite = status === 'paid' && !data?.meetLink;

  // Keep checking for as long as the booking can still change. The server ends it
  // by reporting "expired". Hidden tabs rest and catch up when they are opened.
  useEffect(() => {
    if (!pending && !awaitingInvite) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    checks.current = 0;
    const schedule = () => {
      if (stopped || (awaitingInvite && checks.current >= 24)) return;
      timer = setTimeout(async () => {
        if (document.visibilityState === 'visible') {
          checks.current += 1;
          await load();
        }
        schedule();
      }, pollDelay(checks.current));
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    schedule();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [pending, awaitingInvite, load]);

  useEffect(() => {
    if (!pending) return;
    const id = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(id);
  }, [pending]);

  useEffect(() => {
    if (!returned) return;
    const id = setTimeout(() => setJustReturned(false), CHECKING_MS);
    return () => clearTimeout(id);
  }, [returned]);

  const shell = 'mx-auto flex w-full max-w-xl flex-col gap-5 px-5 pb-12';

  if (!data) {
    const failed = !busy && problem;
    return (
      <div className={shell}>
        <div className={`${card} text-center`}>
          {failed ? (
            <>
              <h1 className="mb-3 text-[24px] font-extrabold text-dark">{t.status.title}</h1>
              <p role="alert" className="mb-6 text-[15px] text-error">{t.status[problem]}</p>
              {problem === 'notFound' ? (
                <Link href="/konsultasi/booking" className={primaryButton}>{t.status.rebook}</Link>
              ) : (
                <button type="button" onClick={load} className={primaryButton}>{t.status.retry}</button>
              )}
            </>
          ) : (
            <p className="flex items-center justify-center gap-3 text-[15px] text-muted">
              <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{t.status.loading}
            </p>
          )}
        </div>
      </div>
    );
  }

  const paid = status === 'paid';
  const expired = status === 'expired';
  const refunded = status === 'refunded';
  const checking = pending && justReturned;

  const fmtDate = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  const fmtTime = (value: string | number) =>
    `${new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })} WIB`;

  // The sheet holds one Indonesian label per package; show the visitor's language.
  const packageId = (['starter', 'family', 'comprehensive'] as const).find((id) => data.service.toLowerCase().endsWith(id));
  const packageName = t.packages.items.find((p) => p.id === packageId)?.name ?? data.service;
  const amount = formatIDR(Number(data.amount) || 0);
  const rows: [string, string][] = [
    [t.confirm.summaryPackage, packageName],
    ...(data.date ? [[t.confirm.summaryDate, fmtDate(data.date)] as [string, string]] : []),
    ...(data.time ? [[t.confirm.summaryTime, `${data.time} WIB`] as [string, string]] : []),
  ];
  const wa = (intro: string) => {
    const message = [
      intro,
      ...rows.map(([k, v]) => `${k}: ${v}`),
      `${t.success.refId}: ${bookingId}`,
    ].join('\n');
    return `${whatsappUrl.split('?')[0]}?text=${encodeURIComponent(message)}`;
  };

  const summary = (
    <div className={card}>
      <SummaryList rows={rows} />
      {!expired && <TotalRow label={paid ? t.confirm.paid : t.confirm.total} amount={amount} />}
    </div>
  );
  const reference = (
    <p className="text-center text-[13px] text-muted">
      {t.success.refId} <span className="font-mono font-bold text-primary">{bookingId}</span>
    </p>
  );
  const info = (text: string) => (
    <p className="flex gap-2.5 rounded-2xl bg-tint-blue px-4 py-3.5 text-[14px] text-primary">
      <CircleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />{text}
    </p>
  );
  const hero = (Icon: typeof Check, tone: string, title: string, body: string) => (
    <div role="status" className="flex flex-col items-center gap-3 pt-2 text-center">
      <span className={`flex h-[72px] w-[72px] items-center justify-center rounded-full ${tone}`}>
        <Icon className="h-9 w-9" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <Heading title={title} subtitle={body} />
    </div>
  );

  if (paid) {
    return (
      <div className={shell}>
        <BookingSteps current="done" />
        {hero(Check, 'bg-success-bg text-success', t.status.paidTitle, t.status.paidBody)}
        {summary}
        <section className={card}>
          <h2 className="mb-3 text-[18px] font-semibold text-dark">{t.success.prepareTitle}</h2>
          <ul className="flex flex-col gap-2">
            {t.success.prepare.map((p) => (
              <li key={p} className="flex gap-2 text-[15px] text-muted">
                <Check className="mt-1 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />{p}
              </li>
            ))}
          </ul>
        </section>
        <p className="text-center text-[14px] text-muted">{data.meetLink ? t.status.inviteSent : t.status.meetPending}</p>
        {reference}
        <div className="flex flex-col gap-2.5">
          {data.date && data.time && (
            <a
              href={googleCalendarUrl({
                date: data.date,
                time: data.time,
                durationMinutes,
                title: t.success.eventTitle,
                details: [packageName, data.meetLink, `${t.success.refId}: ${bookingId}`].filter(Boolean).join('\n'),
              })}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryButton}
            >
              <CalendarPlus className="h-5 w-5" aria-hidden="true" />{t.success.addToCalendar}
            </a>
          )}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {data.meetLink && (
              <a href={data.meetLink} target="_blank" rel="noopener noreferrer" className={`${outlineButton} flex-1`}>{t.success.joinMeet}</a>
            )}
            <a href={wa(t.success.waIntro)} target="_blank" rel="noopener noreferrer" className={`${outlineButton} flex-1`}>{t.success.whatsapp}</a>
          </div>
        </div>
      </div>
    );
  }

  if (checking) {
    return (
      <div className={shell}>
        <BookingSteps current="payment" />
        {hero(Clock, 'bg-light-blue text-primary', t.status.checkingTitle, t.status.checkingBody)}
        {summary}
        {reference}
        {info(t.status.checkingNote)}
      </div>
    );
  }

  if (pending) {
    const left = data.deadline ? minutesLeft(data.deadline, now) : null;
    return (
      <div className={shell}>
        <BookingSteps current="payment" />
        <Heading title={t.status.pendingTitle} subtitle={t.status.pendingBody} />
        {data.deadline && left !== null && (
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-warning-bg px-5 py-4 text-dark">
            <p className="text-[15px] font-semibold">{t.status.payBefore}<br />{fmtTime(data.deadline)}</p>
            <p className="text-right text-[22px] font-extrabold leading-tight">
              {left > 0 ? `${left} ${t.status.minutesLeft}` : t.status.lessThanMinute}
            </p>
          </div>
        )}
        {summary}
        {data.paymentUrl ? (
          <a href={data.paymentUrl} className={payButton}>{t.confirm.pay} {amount}</a>
        ) : (
          info(t.payment.noPayUrl)
        )}
        <div className="flex items-center justify-between gap-4">
          <p role="status" className={`text-[14px] ${problem ? 'text-error' : 'text-muted'}`}>
            {problem ? t.status[problem] : (<>{t.status.notReceived}<br />{t.status.lastChecked} {fmtTime(checkedAt)}</>)}
          </p>
          <button type="button" onClick={load} disabled={busy} className={twMerge(outlineButton, 'min-h-11 shrink-0 px-4 text-[14px]')}>
            {busy ? t.status.checking : t.status.checkStatus}
          </button>
        </div>
        {reference}
        <a href={wa(t.success.waPaid)} target="_blank" rel="noopener noreferrer" className={textLink}>{t.status.alreadyPaid}</a>
      </div>
    );
  }

  return (
    <div className={shell}>
      {expired && <BookingSteps current="payment" />}
      {expired
        ? hero(Clock, 'bg-error-bg text-error', t.status.expiredTitle, t.status.expiredBody)
        : hero(
            CircleAlert,
            'bg-light-blue text-primary',
            refunded ? t.status.refundedTitle : t.status.cancelledTitle,
            refunded ? t.status.refundedBody : t.status.cancelledBody,
          )}
      {summary}
      {reference}
      {expired && info(t.status.expiredPaid)}
      <Link href="/konsultasi/booking" className={primaryButton}>{t.status.rebook}</Link>
      <a href={wa(t.success.waHelp)} target="_blank" rel="noopener noreferrer" className={outlineButton}>{t.success.whatsapp}</a>
    </div>
  );
}
