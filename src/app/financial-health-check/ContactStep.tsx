'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { TextField } from './fields';
import { contactSchema, type LeadResponse } from './lib/schema';
import { STRINGS } from './lib/strings';
import type { Answers } from './lib/types';

export const EMPTY_CONTACT = { name: '', email: '', phone: '', consent: false };
export type ContactDetails = typeof EMPTY_CONTACT;

/** What happened to the report, so the result page can say so. */
export type Delivery = { status: 'emailed'; email: string } | { status: 'notEmailed' | 'notSaved' };

/** The last step. The result opens once the lead is saved. */
export function ContactStep({
  answers, details, onDetailsChange, onBack, onDone, headingRef,
}: {
  answers: Answers;
  details: ContactDetails;
  onDetailsChange: (details: ContactDetails) => void;
  onBack: () => void;
  onDone: (delivery: Delivery) => void;
  headingRef: React.Ref<HTMLHeadingElement>;
}) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  const { title, body } = t.steps[4];
  const { consent, ...contact } = details;
  const [website, setWebsite] = useState('');
  const [invalid, setInvalid] = useState<string[]>([]);
  const focusError = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'limited' | 'failed'>('idle');

  const input = (key: keyof typeof contact) => ({
    value: contact[key],
    onChange: (value: string) => {
      onDetailsChange({ ...details, [key]: value });
      setInvalid((fields) => fields.filter((f) => f !== key));
    },
    error: invalid.includes(key) ? t.errors[key] : undefined,
  });

  useEffect(() => {
    if (invalid.length > 0 && focusError.current) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    focusError.current = false;
  }, [invalid]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(contact);
    const problems = parsed.success ? [] : parsed.error.issues.map((issue) => String(issue.path[0]));
    if (!consent) problems.push('consent');
    focusError.current = true;
    setInvalid(problems);
    if (problems.length > 0 || status === 'sending') return;

    setStatus('sending');
    try {
      const response = await fetch('/api/health-check-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, consent, lang, answers, website }),
      });
      if (response.ok) {
        const { emailed } = (await response.json()) as LeadResponse;
        return onDone(emailed ? { status: 'emailed', email: contact.email.trim() } : { status: 'notEmailed' });
      }
      setStatus(response.status === 429 ? 'limited' : 'failed');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 rounded-2xl border border-light-blue bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7">
        <div className="flex flex-col gap-1">
          <h2 ref={headingRef} tabIndex={-1} className="text-[22px] font-extrabold tracking-[-0.5px] text-dark outline-none">
            {title}
          </h2>
          <p className="text-[14px] text-muted">{body}</p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {t.contact.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2.5 text-[14px] text-dark">
              <Check size={20} aria-hidden="true" className="shrink-0 text-success" />
              {bullet}
            </li>
          ))}
        </ul>
        <TextField label={t.contact.name} type="text" autoComplete="name" maxLength={100} {...input('name')} />
        <TextField label={t.contact.email} type="email" autoComplete="email" maxLength={200} {...input('email')} />
        <TextField label={`${t.contact.phone} (${t.optional})`} type="tel" autoComplete="tel" maxLength={20} {...input('phone')} />
        {/* Bots fill this in; people never see it. */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-dark">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                onDetailsChange({ ...details, consent: e.target.checked });
                setInvalid((fields) => fields.filter((f) => f !== 'consent'));
              }}
              aria-invalid={invalid.includes('consent')}
              aria-describedby={invalid.includes('consent') ? 'consent-error' : undefined}
              className="mt-0.5 size-5 shrink-0 accent-primary"
            />
            <span>{t.contact.consent}</span>
          </label>
          {invalid.includes('consent') && (
            <p id="consent-error" className="text-[13px] font-medium text-error">{t.errors.consent}</p>
          )}
          <Link href={t.contact.privacyHref} target="_blank" className="self-start text-[13px] text-primary underline">
            {t.contact.privacy}
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p role="alert" className="text-[14px] font-medium text-error empty:hidden">
          {status === 'limited' || status === 'failed' ? t.contact[status] : null}
        </p>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="min-h-12 rounded-full bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-navy disabled:opacity-60"
        >
          {status === 'sending' ? t.contact.sending : t.finish}
        </button>
        {/* A problem on our side must not cost the visitor their result. */}
        {(status === 'limited' || status === 'failed') && (
          <button
            type="button"
            onClick={() => onDone({ status: 'notSaved' })}
            className="min-h-12 rounded-full border border-primary px-6 text-[15px] font-semibold text-primary hover:bg-light-blue"
          >
            {t.contact.skip}
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          disabled={status === 'sending'}
          className="min-h-11 text-[14px] font-semibold text-primary hover:underline disabled:opacity-60"
        >
          {t.back}
        </button>
      </div>
    </form>
  );
}
