'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';
import {
  EMPTY_INQUIRY, inquiryWhatsAppUrl, invalidFields, type KorporatInquiry as Inquiry, type RequiredField,
} from '@/lib/korporat-inquiry';

const INPUT =
  'w-full bg-[#F5F8FC] border rounded-[10px] px-4 text-[16px] text-dark placeholder:text-[#6B7F8E] outline-none focus:ring-2 focus:ring-amber/40 focus:border-amber';
const LABEL = 'block text-[13px] font-semibold text-[#3A5A70] mb-1.5';
const G2 = 'grid grid-cols-1 sm:grid-cols-2 sm:items-start gap-x-5 gap-y-2';
const BUTTON =
  'inline-flex flex-1 items-center justify-center gap-2.5 min-h-[52px] px-6 rounded-full text-[15px] font-semibold transition disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2';

type TextKey = 'company' | 'picName' | 'picRole' | 'email' | 'participants' | 'location' | 'timing';
type Status = 'idle' | 'sending' | 'emailed' | 'whatsapp' | 'failed';

/**
 * Closes /korporat, and every "request a quotation" button on the page leads
 * here. The company fills it in once, then picks WhatsApp (opens a ready
 * message, nothing is stored) or email (sent by /api/korporat/inquiry).
 */
export const KorporatInquiry: React.FC = () => {
  const { lang } = useLang();
  const t = translations[lang].korporat.inquiry;
  const [form, setForm] = useState<Inquiry>(EMPTY_INQUIRY);
  const [website, setWebsite] = useState('');
  const [touched, setTouched] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);

  // The form is much taller than the confirmation that replaces it, so without
  // this a phone is left looking at the footer.
  useEffect(() => {
    if (status !== 'emailed') return;
    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: 'center' });
  }, [status]);

  const invalid = invalidFields(form);
  const showError = (key: string) =>
    Boolean(touched[key as RequiredField] && invalid.includes(key as RequiredField));

  const set = (change: Partial<Inquiry>) => {
    setForm((f) => ({ ...f, ...change }));
    if (status !== 'sending') setStatus('idle');
  };

  /** Marks what is missing and moves to the first of it. */
  const check = () => {
    if (invalid.length === 0) return true;
    setTouched(Object.fromEntries(invalid.map((key) => [key, true])));
    formRef.current?.querySelector<HTMLElement>(`[data-field="${invalid[0]}"]`)?.focus();
    return false;
  };

  const viaWhatsApp = () => {
    if (!check()) return;
    window.open(inquiryWhatsAppUrl(form), '_blank', 'noopener,noreferrer');
    setStatus('whatsapp');
  };

  const viaEmail = async () => {
    if (!check()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/korporat/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, website }),
      });
      setStatus(res.ok ? 'emailed' : 'failed');
    } catch {
      setStatus('failed');
    }
  };

  const text = (key: TextKey, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const required = key in t.errors;
    const bad = showError(key);
    return (
      <div>
        <label className={LABEL} htmlFor={`inquiry-${key}`}>
          {t.fields[key].label} {required && <span className="text-error">*</span>}
        </label>
        <input
          id={`inquiry-${key}`}
          data-field={key}
          type="text"
          maxLength={100}
          className={`${INPUT} h-[48px] ${bad ? 'border-error' : 'border-[#CBDCEA]'}`}
          placeholder={t.fields[key].placeholder}
          value={form[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          onBlur={() => required && setTouched((v) => ({ ...v, [key]: true }))}
          required={required}
          aria-invalid={bad}
          aria-describedby={required ? `inquiry-${key}-error` : undefined}
          {...props}
        />
        {/* Always rendered, so fields side by side stay aligned. */}
        <p id={`inquiry-${key}-error`} className="mt-1 min-h-[18px] text-[13px] leading-[18px] text-error">
          {bad ? t.errors[key as RequiredField] : ''}
        </p>
      </div>
    );
  };

  const choices = (
    key: 'format' | 'duration' | 'topics',
    options: { id: string; label: string }[],
  ) => {
    const multiple = key === 'topics';
    const bad = showError(key);
    return (
      <fieldset aria-describedby={bad ? `inquiry-${key}-error` : undefined}>
        <legend className={LABEL}>
          {t.fields[key].label} {key === 'format' && <span className="text-error">*</span>}
        </legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o, i) => {
            const on = multiple ? form.topics.includes(o.id) : form[key] === o.id;
            return (
              <label
                key={o.id}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber has-[:focus-visible]:ring-offset-2 ${
                  on ? 'border-primary bg-primary text-white' : `${bad ? 'border-error' : 'border-[#CBDCEA]'} bg-white text-dark hover:bg-tint-blue`
                }`}
              >
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={`inquiry-${key}`}
                  data-field={i === 0 ? key : undefined}
                  className="sr-only"
                  checked={on}
                  onChange={() =>
                    set(
                      multiple
                        ? { topics: on ? form.topics.filter((id) => id !== o.id) : [...form.topics, o.id] }
                        : { [key]: o.id },
                    )
                  }
                />
                {on && <Check size={15} strokeWidth={3} aria-hidden="true" />}
                {o.label}
              </label>
            );
          })}
        </div>
        <p id={`inquiry-${key}-error`} className="mt-1 min-h-[18px] text-[13px] leading-[18px] text-error">
          {bad ? t.errors.format : ''}
        </p>
      </fieldset>
    );
  };

  return (
    <section id="penawaran" className="scroll-mt-[72px] bg-page-bg pb-24">
      <div className="mx-auto w-full max-w-screen-xl px-5 sm:px-10 lg:px-20">
        <div
          className="grid grid-cols-1 desktop:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 desktop:gap-12 rounded-[24px] p-4 pt-8 sm:p-10"
          style={{ background: 'linear-gradient(170deg, #153A56 0%, #0F2C42 100%)' }}
        >
          <div className="px-2 sm:px-0 desktop:pt-4">
            <h2 className="text-[26px] lg:text-[34px] font-extrabold leading-[1.16] tracking-[-0.9px] text-white text-balance">
              {t.title}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-white/75">{t.subtitle}</p>
            <ol className="mt-8 flex flex-col gap-4 list-none p-0">
              {t.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-[15px] leading-[1.5] text-white">
                  <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-mint font-mono text-[13px] font-bold text-navy">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {status === 'emailed' ? (
            <div ref={sentRef} tabIndex={-1} role="status" className="outline-none flex flex-col items-center justify-center gap-3 rounded-2xl bg-white px-6 py-16 text-center">
              <CheckCircle2 size={44} strokeWidth={1.8} className="text-success" aria-hidden="true" />
              <p className="text-[22px] font-extrabold text-navy">{t.sent.title}</p>
              <p className="max-w-[42ch] text-[15px] leading-[1.6] text-muted">
                {t.sent.body} <span className="font-semibold text-dark [overflow-wrap:anywhere]">{form.email.trim()}</span>.
              </p>
            </div>
          ) : (
            <form
              ref={formRef}
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (status !== 'sending') void viaEmail();
              }}
              className="flex flex-col gap-2 rounded-2xl bg-white p-5 sm:p-7"
            >
              {text('company', { autoComplete: 'organization', maxLength: 150 })}
              <div className={G2}>
                {text('picName', { autoComplete: 'name' })}
                {text('picRole', { autoComplete: 'organization-title' })}
                {text('email', { type: 'email', autoComplete: 'email', maxLength: 200 })}
                {text('participants', { inputMode: 'numeric', maxLength: 5 })}
              </div>
              {choices('format', t.options.format)}
              <div className={G2}>
                {text('location')}
                {text('timing')}
              </div>
              {choices('duration', t.options.duration)}
              {choices('topics', t.options.topics)}

              <div>
                <label className={LABEL} htmlFor="inquiry-notes">{t.fields.notes.label}</label>
                <textarea
                  id="inquiry-notes"
                  rows={3}
                  maxLength={1000}
                  className={`${INPUT} block border-[#CBDCEA] py-3`}
                  placeholder={t.fields.notes.placeholder}
                  value={form.notes}
                  onChange={(e) => set({ notes: e.target.value })}
                />
              </div>

              <div className="hidden" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
              </div>

              <div aria-live="polite">
                {status === 'failed' && (
                  <p className="mt-3 rounded-2xl bg-error-bg px-4 py-3.5 text-[14px] font-medium text-error">{t.failed}</p>
                )}
                {status === 'whatsapp' && (
                  <p className="mt-3 rounded-2xl bg-success-bg px-4 py-3.5 text-[14px] font-medium text-success">
                    {t.whatsappOpened}{' '}
                    <a href={inquiryWhatsAppUrl(form)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      {t.whatsappAgain}
                    </a>
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={viaWhatsApp}
                  disabled={status === 'sending'}
                  className={`${BUTTON} bg-amber text-[#3A2405] hover:brightness-105`}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  {t.whatsapp}
                </button>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className={`${BUTTON} border border-primary bg-white text-primary hover:bg-tint-blue`}
                >
                  <Mail size={18} aria-hidden="true" />
                  {status === 'sending' ? t.sending : t.emailButton}
                </button>
              </div>
              <p className="mt-2 text-center text-[13px] leading-[1.5] text-muted">
                {t.privacy.text}{' '}
                <Link href={t.privacy.href} className="font-semibold text-primary underline underline-offset-2">
                  {t.privacy.link}
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
