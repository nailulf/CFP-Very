'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronDown, CircleAlert, Clock, Lock } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';
import { SchedulePicker } from './SchedulePicker';
import {
  BookingSteps, Heading, SummaryList, TotalRow,
  card, outlineButton, payButton, primaryButton, textLink,
} from './BookingUI';
import { EMPTY_BOOKING, type BookingForm, type BookingStep } from './lib/types';
import { parseDraft, readDraft, saveDraft } from './lib/draft';
import { PAY_NOW_PARAM } from '@/lib/konsultasi-payment-window';
import { formatIDR } from '@/lib/konsultasi-packages';
import type { KonsultasiPackageId } from '@/lib/konsultasi-packages';
import type { PackagePricing } from '@/lib/settings-config';

type Props = {
  enabled: boolean;
  dates: string[];
  slotsByDate: Record<string, string[]>;
  whatsappUrl: string;
  pricing: PackagePricing;
};

const FORM_ID = 'booking-form';

export default function BookingFlow({ enabled, dates, slotsByDate: offered, whatsappUrl, pricing }: Props) {
  const router = useRouter();
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking;
  const [step, setStep] = useState<BookingStep>('schedule');
  const [form, setForm] = useState<BookingForm>(EMPTY_BOOKING);
  const [restored, setRestored] = useState(false);
  // Phones only: package cards whose feature list is open.
  const [openPackages, setOpenPackages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  // Times refused at submit. The page data is refreshed too, but may briefly lag.
  const [taken, setTaken] = useState<string[]>([]);
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; phone?: boolean }>({});
  const top = useRef<HTMLDivElement>(null);

  const slotsByDate = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(offered).map(([d, times]) => [d, times.filter((s) => !taken.includes(`${d} ${s}`))]),
      ),
    [offered, taken],
  );

  // Restore an unfinished booking once, after hydration (the server can't see it).
  useEffect(() => {
    const draft = parseDraft(readDraft(), EMPTY_BOOKING, Object.keys(pricing), offered);
    if (draft) {
      setForm(draft.form);
      setStep(draft.step);
    }
    setRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (restored && !submitting) saveDraft({ step, form });
  }, [restored, submitting, step, form]);

  const set = (patch: Partial<BookingForm>) => setForm((f) => ({ ...f, ...patch }));
  const touch = (k: 'name' | 'email' | 'phone') => setTouched((prev) => ({ ...prev, [k]: true }));
  const goTo = (next: BookingStep) => {
    setError(null);
    setStep(next);
    top.current?.scrollIntoView();
  };

  const fmtDate = (iso: string, size: 'long' | 'short' = 'long') =>
    new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
      weekday: size, day: 'numeric', month: size, year: size === 'long' ? 'numeric' : undefined,
    });

  const pkgPrice = (id: string) => pricing[id as KonsultasiPackageId] ?? null;
  const pkgAmount = (id: string) => {
    const p = pkgPrice(id);
    return p ? (p.salePrice ?? p.price) : 0;
  };
  const selectedPkg = t.packages.items.find((p) => p.id === form.packageId);
  const amount = formatIDR(pkgAmount(form.packageId));

  if (!enabled) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 pb-12">
        <div className={`${card} text-center`}>
          <h1 className="text-[24px] font-extrabold text-dark mb-3">{t.closed.title}</h1>
          <p className="text-[15px] text-muted mb-6">{t.closed.body}</p>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={primaryButton}>{t.closed.cta}</a>
        </div>
      </div>
    );
  }

  const nameValid = form.name.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const phoneValid = form.phone.trim().length >= 1;
  const missing = [
    !form.packageId && t.schedule.missingPackage,
    !form.date && t.schedule.missingDate,
    !form.timeSlot && t.schedule.missingTime,
  ].filter(Boolean);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/konsultasi/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, name: form.name.trim(), email: form.email.trim() }),
      });
      const data = await res.json();
      if (data.code === 'slot_unavailable') {
        setTaken((prev) => [...prev, `${form.date} ${form.timeSlot}`]);
        set({ timeSlot: '' });
        setShowMissing(false);
        goTo('retime');
        router.refresh();
        setSubmitting(false);
        return;
      }
      if (!res.ok || !data.success) {
        setError(data.code === 'availability_unverified' ? t.payment.availabilityUnverified : t.confirm.error);
        setSubmitting(false);
        return;
      }

      // Keep the customer's details for a possible rebooking, but not this schedule.
      saveDraft({ step: 'schedule', form: { ...form, date: '', timeSlot: '' } });
      // The status page takes this page's place and opens the payment on top of
      // itself, so closing the payment always leaves the customer at their booking.
      router.replace(`/konsultasi/booking/status/${data.bookingId}?${PAY_NOW_PARAM}=1`);
    } catch {
      setError(t.confirm.error);
      setSubmitting(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (step === 'schedule' || step === 'retime') {
      if (missing.length > 0) return setShowMissing(true);
      if (step === 'schedule') return goTo('details');
      return void submit();
    }
    if (step === 'details') {
      if (nameValid && emailValid && phoneValid) return goTo('confirm');
      setTouched({ name: true, email: true, phone: true });
      document.getElementById(!nameValid ? 'booking-name' : !emailValid ? 'booking-email' : 'booking-phone')?.focus();
      return;
    }
    void submit();
  };

  const input = 'h-[48px] w-full bg-[#F5F8FC] border rounded-[10px] px-4 text-[16px] outline-none focus:ring-2 focus:ring-amber/40 focus:border-amber';
  const label = 'block text-[13px] font-semibold text-[#3A5A70] mb-1.5';
  const field = (
    key: 'name' | 'email' | 'phone',
    text: string,
    valid: boolean,
    message: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
    hint = '',
  ) => {
    const invalid = Boolean(touched[key] && !valid);
    return (
      <div>
        <label className={label} htmlFor={`booking-${key}`}>{text} <span className="text-error">*</span></label>
        <input
          id={`booking-${key}`}
          className={`${input} ${invalid ? 'border-error' : 'border-[#CBDCEA]'}`}
          value={form[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          onBlur={() => touch(key)}
          aria-invalid={invalid}
          aria-describedby={`booking-${key}-hint`}
          {...props}
        />
        <p id={`booking-${key}-hint`} className={`mt-1.5 min-h-[18px] text-[13px] leading-[18px] ${invalid ? 'text-error' : 'text-muted'}`}>
          {invalid ? message : hint}
        </p>
      </div>
    );
  };

  const scheduleRows: [string, string][] = [
    [t.confirm.summaryPackage, selectedPkg?.name ?? t.confirm.empty],
    [t.confirm.summaryDate, form.date ? fmtDate(form.date) : t.confirm.empty],
    [t.confirm.summaryTime, form.timeSlot ? `${form.timeSlot} WIB` : t.confirm.empty],
  ];
  const contactRows: [string, string][] = [
    [t.confirm.summaryName, form.name],
    [t.confirm.summaryEmail, form.email],
    [t.confirm.summaryPhone, form.phone],
    ...(form.topic.trim() ? [[t.confirm.summaryTopic, form.topic] as [string, string]] : []),
  ];

  const paying = step === 'confirm' || step === 'retime';
  const holdNote = (
    <p className="flex gap-2.5 rounded-2xl bg-warning-bg px-4 py-3.5 text-[14px] text-dark">
      <Clock className="mt-0.5 h-[18px] w-[18px] shrink-0 text-warning" aria-hidden="true" />{t.confirm.hold}
    </p>
  );
  const picker = (
    <div className={card}>
      <SchedulePicker dates={dates} slotsByDate={slotsByDate} date={form.date} timeSlot={form.timeSlot} onChange={set} />
    </div>
  );

  return (
    <div ref={top} className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col px-5 scroll-mt-4">
      <BookingSteps current={step === 'schedule' ? 'schedule' : 'payment'} />

      <form id={FORM_ID} onSubmit={onSubmit} noValidate className="mt-7 flex flex-1 flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {step === 'schedule' && (
            <>
              <Heading title={t.packages.label} />
              {/* From sm up, each card spans 5 shared rows (name, price, audience, duration,
                  features) via subgrid, so every row lines up whatever the copy length. On a
                  phone the list folds away behind its own toggle. The name button's
                  ::after covers the card, so tapping anywhere else chooses the package. */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-x-4">
                {t.packages.items.map((p) => {
                  const selected = form.packageId === p.id;
                  const pr = pkgPrice(p.id);
                  const open = openPackages.includes(p.id);
                  const listId = `package-features-${p.id}`;
                  return (
                    <div
                      key={p.id}
                      className={`relative grid grid-cols-[auto_1fr_auto] content-start gap-x-3 gap-y-2 rounded-2xl border p-4 text-left transition has-[[aria-pressed]:focus-visible]:ring-2 has-[[aria-pressed]:focus-visible]:ring-amber sm:row-span-5 sm:grid-cols-1 sm:grid-rows-subgrid sm:gap-y-3 sm:p-5 ${selected ? 'border-primary bg-[#F5F8FC] ring-2 ring-primary/30' : 'border-light-blue bg-white hover:border-[#CBDCEA]'}`}
                    >
                      {p.id === 'family' && (
                        <span className="absolute -top-2.5 right-4 rounded-full bg-amber px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.5px] text-dark">{t.packages.popular}</span>
                      )}
                      <span aria-hidden="true" className={`h-5 w-5 rounded-full bg-white sm:hidden ${selected ? 'border-[6px] border-primary' : 'border-2 border-subtle'}`} />
                      <button
                        type="button"
                        onClick={() => {
                          set({ packageId: p.id });
                          setOpenPackages((ids) => (ids.includes(p.id) ? ids : [...ids, p.id]));
                        }}
                        aria-pressed={selected}
                        aria-describedby={`package-price-${p.id} package-about-${p.id}`}
                        className="text-left text-[16px] font-extrabold leading-tight text-dark outline-none after:absolute after:inset-0 after:rounded-2xl max-[359px]:col-span-2"
                      >
                        {p.name}
                      </button>
                      <span id={`package-price-${p.id}`} className="text-right text-[16px] font-extrabold leading-tight text-primary max-[359px]:col-span-2 max-[359px]:col-start-2 max-[359px]:text-left sm:-mt-2 sm:self-end sm:text-left sm:text-[20px]">
                        {pr?.salePrice != null && (
                          <span className="block text-[13px] font-semibold text-muted line-through">{formatIDR(pr.price)}</span>
                        )}
                        {formatIDR(pkgAmount(p.id))}
                      </span>
                      <span id={`package-about-${p.id}`} className="col-span-2 col-start-2 text-[13px] leading-snug text-muted sm:col-auto">{p.audience}</span>
                      <span className="col-span-2 col-start-2 font-mono text-[11px] font-bold uppercase tracking-[0.5px] text-primary sm:col-auto">{p.duration}</span>
                      <button
                        type="button"
                        onClick={() => setOpenPackages((ids) => (open ? ids.filter((id) => id !== p.id) : [...ids, p.id]))}
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-label={`${open ? t.packages.hideDetails : t.packages.showDetails}: ${p.name}`}
                        className="relative z-10 col-span-2 col-start-2 -my-2 flex min-h-[44px] items-center gap-1.5 justify-self-start rounded-lg text-[13px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-amber sm:hidden"
                      >
                        {open ? t.packages.hideDetails : t.packages.showDetails}
                        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>
                      <ul id={listId} className={`col-span-2 col-start-2 flex-col gap-1.5 sm:col-auto sm:flex sm:self-start ${open ? 'flex' : 'hidden'}`}>
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-[13px] leading-snug text-muted">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />{f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              {picker}
            </>
          )}

          {step === 'retime' && (
            <>
              <p role="alert" className="flex gap-2.5 rounded-2xl bg-error-bg px-4 py-3.5 text-[14px] font-medium text-error">
                <CircleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />{t.retime.alert}
              </p>
              <Heading title={t.retime.title} subtitle={t.retime.subtitle} />
              {picker}
            </>
          )}

          {step === 'details' && (
            <>
              <Heading title={t.details.title} subtitle={t.details.subtitle} />
              <div className={`${card} flex flex-col gap-3`}>
                {field('name', t.details.nameLabel, nameValid, t.details.errName, { autoComplete: 'name' })}
                {field('email', t.details.emailLabel, emailValid, t.details.errEmail, { type: 'email', autoComplete: 'email' }, t.details.emailHint)}
                {field('phone', t.details.phoneLabel, phoneValid, t.details.errPhone, { type: 'tel', autoComplete: 'tel' })}
                <div>
                  <label className={label} htmlFor="booking-topic">{t.details.topicLabel} <span className="font-normal text-muted">({t.details.optional})</span></label>
                  <textarea id="booking-topic" maxLength={2000} placeholder={t.details.topicHint} className="min-h-[120px] w-full rounded-[10px] border border-[#CBDCEA] bg-[#F5F8FC] p-4 text-[16px] outline-none placeholder:text-muted focus:border-amber focus:ring-2 focus:ring-amber/40" value={form.topic} onChange={(e) => set({ topic: e.target.value })} />
                </div>
              </div>
            </>
          )}

          {step === 'confirm' && (
            <>
              <Heading title={t.confirm.title} />
              {([
                [t.confirm.scheduleTitle, t.confirm.editSchedule, 'schedule', scheduleRows],
                [t.confirm.contactTitle, t.confirm.editDetails, 'details', contactRows],
              ] as const).map(([title, edit, target, rows]) => (
                <section key={target} className={card}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[18px] font-semibold text-dark">{title}</h2>
                    <button type="button" disabled={submitting} aria-label={edit} onClick={() => goTo(target)} className={`${textLink} -my-2`}>{t.confirm.edit}</button>
                  </div>
                  <SummaryList rows={[...rows]} />
                </section>
              ))}
              <div className="lg:hidden">{holdNote}</div>
            </>
          )}

          <Link href="/konsultasi" className={`${textLink} self-start lg:mb-10`}>&larr; {t.backToInfo}</Link>
        </div>

        {/* Order and action: beside the form on a wide screen, pinned to the bottom on a phone. */}
        <aside className="sticky bottom-0 z-10 -mx-5 flex flex-col gap-3 border-t border-light-blue bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 lg:top-6 lg:bottom-auto lg:mx-0 lg:mb-10 lg:w-[360px] lg:rounded-2xl lg:border lg:p-6 lg:shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="hidden lg:block">
            <h2 className="mb-4 text-[18px] font-semibold text-dark">{step === 'confirm' ? t.confirm.priceTitle : t.confirm.orderTitle}</h2>
            <SummaryList rows={step === 'confirm' ? [[selectedPkg?.name ?? '', amount]] : scheduleRows} />
            {selectedPkg && <TotalRow label={t.confirm.total} amount={amount} />}
          </div>
          {step !== 'confirm' && selectedPkg && (
            <div className="flex items-center justify-between gap-3 lg:hidden">
              <p className="min-w-0 text-[13px] leading-snug text-muted">
                {selectedPkg.name}
                <span className="block">{form.date ? `${fmtDate(form.date, 'short')}${form.timeSlot ? ` · ${form.timeSlot} WIB` : ''}` : t.confirm.empty}</span>
              </p>
              <p className="text-[18px] font-extrabold text-primary">{amount}</p>
            </div>
          )}
          {step === 'confirm' && <div className="hidden lg:block">{holdNote}</div>}
          {showMissing && missing.length > 0 && (step === 'schedule' || step === 'retime') && (
            <p role="alert" className="text-[14px] font-medium text-error">{t.schedule.missing} {missing.join(', ')}</p>
          )}
          {error && <p role="alert" className="text-[14px] font-medium text-error">{error}</p>}

          <div className="flex gap-2.5">
            {step === 'details' && (
              <button type="button" onClick={() => goTo('schedule')} className={outlineButton}>{t.back}</button>
            )}
            <button type="submit" disabled={submitting} className={`${paying ? payButton : primaryButton} flex-1`}>
              {submitting ? t.confirm.submitting : paying ? `${t.confirm.pay} ${amount}` : step === 'details' ? t.review : t.next}
            </button>
          </div>
          {paying && (
            <p className="flex items-center justify-center gap-1.5 text-[13px] text-muted">
              <Lock className="h-4 w-4" aria-hidden="true" />{t.confirm.secure}
            </p>
          )}
        </aside>
      </form>
    </div>
  );
}
