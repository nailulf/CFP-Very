'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Download } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { TextField } from './fields';
import { computeHealthCheckResults, firstSteps, ratiosByNeed } from './lib/calculations';
import { contactSchema, type LeadResponse } from './lib/schema';
import { STRINGS, fullRupiah, ratioNote, ratioValue, stepText } from './lib/strings';
import type { Answers, HealthCheckResults, RatioStatus } from './lib/types';

const card = 'rounded-2xl border border-light-blue bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7';
const cardTitle = 'text-[22px] font-extrabold leading-tight tracking-[-0.5px] text-dark';

// The amber "warning" text is too light to read at this size, so "fair" uses a darker shade.
const PILL: Record<RatioStatus, string> = {
  green: 'bg-success-bg text-success',
  yellow: 'bg-warning-bg text-[#7A6000]',
  red: 'bg-error-bg text-error',
};
const VALUE: Record<RatioStatus, string> = { green: 'text-success', yellow: 'text-[#7A6000]', red: 'text-error' };

function ScoreHero({ results, headingRef }: { results: HealthCheckResults; headingRef: React.Ref<HTMLHeadingElement> }) {
  const t = STRINGS[useLang().lang].results;
  const score = Math.round(results.overallScore);
  const [label, message] = t.level[results.overallLevel];
  const count = (status: RatioStatus) => Object.values(results.ratios).filter((r) => r.status === status).length;

  return (
    <section className="bg-gradient-to-b from-navy to-[#1E5070] px-5 pb-8 pt-24 text-white sm:pt-28">
      <div className="mx-auto flex max-w-[1040px] flex-col gap-3.5">
        <h1 ref={headingRef} tabIndex={-1} className="text-[18px] font-semibold outline-none">{t.title}</h1>
        <p className="flex items-end gap-2.5">
          <span className="text-[80px] font-extrabold leading-[0.9] tracking-[-3px] text-amber sm:text-[112px]">{score}</span>
          <span className="text-[18px] font-semibold text-light-blue">{t.outOf}</span>
        </p>
        <div className="h-2.5 max-w-[580px] rounded-full bg-white/20" aria-hidden="true">
          <div className="h-full rounded-full bg-amber" style={{ width: `${score}%` }} />
        </div>
        <p className="text-[16px]"><strong>{label}.</strong> {message}</p>
        <ul className="flex flex-wrap gap-2">
          {(['red', 'yellow', 'green'] as const).filter((s) => count(s) > 0).map((status) => (
            <li key={status} className={`rounded-full px-3 py-1.5 text-[13px] font-bold ${PILL[status]}`}>
              {count(status)} {t.status[status].toLowerCase()}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Ratios({ answers, results }: { answers: Answers; results: HealthCheckResults }) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  return (
    <section className={card}>
      <h2 className={cardTitle}>{t.results.ratiosTitle}</h2>
      <p className="mt-1 text-[14px] text-muted">{t.results.ratiosBody}</p>
      <ul className="mt-4 divide-y divide-light-blue">
        {ratiosByNeed(results).map((key) => {
          const ratio = results.ratios[key];
          return (
            <li key={key} className="flex flex-col gap-1.5 py-3.5 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-semibold text-dark">{t.ratio[key].name}</h3>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-bold ${PILL[ratio.status]}`}>
                  {t.results.status[ratio.status]}
                </span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={`font-mono text-[22px] font-bold ${VALUE[ratio.status]}`}>{ratioValue(key, answers, ratio, lang)}</p>
                <p className="text-[13px] text-muted">{t.ratio[key].target(answers)}</p>
              </div>
              <p className="text-[14px] text-dark">{ratioNote(key, answers, ratio, lang)}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Saved = LeadResponse & { email: string };

function ContactForm({ answers, onSaved }: { answers: Answers; onSaved: (saved: Saved) => void }) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [invalid, setInvalid] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'limited' | 'failed'>('idle');

  const input = (key: keyof typeof contact) => ({
    value: contact[key],
    onChange: (value: string) => {
      setContact((c) => ({ ...c, [key]: value }));
      setInvalid((fields) => fields.filter((f) => f !== key));
    },
    error: invalid.includes(key) ? t.errors[key] : undefined,
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(contact);
    const problems = parsed.success ? [] : parsed.error.issues.map((issue) => String(issue.path[0]));
    if (!consent) problems.push('consent');
    setInvalid(problems);
    if (problems.length > 0 || status === 'sending') return;

    setStatus('sending');
    try {
      const response = await fetch('/api/health-check-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, consent, lang, answers, website }),
      });
      if (response.ok) return onSaved({ ...((await response.json()) as LeadResponse), email: contact.email.trim() });
      setStatus(response.status === 429 ? 'limited' : 'failed');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <section className={card}>
      <h2 className={cardTitle}>{t.contact.title}</h2>
      <p className="mt-1 text-[14px] text-muted">{t.contact.body}</p>
      <ul className="mt-4 flex flex-col gap-2.5">
        {t.contact.bullets.map((bullet) => (
          <li key={bullet} className="flex gap-2.5 text-[14px] text-dark">
            <Check size={20} aria-hidden="true" className="shrink-0 text-success" />
            {bullet}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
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
                setConsent(e.target.checked);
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

        <button
          type="submit"
          disabled={status === 'sending'}
          className="min-h-12 rounded-full bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-navy disabled:opacity-60"
        >
          {status === 'sending' ? t.contact.sending : t.contact.submit}
        </button>
        <p role="alert" className="text-[14px] font-medium text-error empty:hidden">
          {status === 'limited' || status === 'failed' ? t.contact[status] : null}
        </p>
      </form>
    </section>
  );
}

function savePdf(base64: string, filename: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Some phones read the file only after the click has returned.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function Plan({ answers, results, saved }: { answers: Answers; results: HealthCheckResults; saved: Saved }) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  const steps = firstSteps(answers, results).map((step) => stepText(step, answers, lang));
  const { pdf, emailed, email } = saved;
  const topRef = useRef<HTMLDivElement>(null);
  // The steps replace a taller form, so bring their start into view.
  useEffect(() => topRef.current?.scrollIntoView({ block: 'start' }), []);

  return (
    <>
      <div ref={topRef} role="status" className="flex scroll-mt-24 gap-3 rounded-2xl bg-success-bg p-4">
        <Check size={24} aria-hidden="true" className="shrink-0 text-success" />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <p className="text-[15px] font-bold text-success">{t.saved.title}</p>
          <p className="text-[14px] text-dark [overflow-wrap:anywhere]">
            {!pdf ? t.saved.noReport : emailed ? t.saved.emailed(email) : t.saved.notEmailed}
          </p>
          {pdf && (
            <button
              type="button"
              onClick={() => savePdf(pdf, t.report.filename)}
              className="mt-2 flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-[14px] font-semibold text-white transition-colors hover:bg-navy"
            >
              <Download size={18} aria-hidden="true" />
              {t.saved.download}
            </button>
          )}
        </div>
      </div>
      <section className={card}>
        <h2 className={cardTitle}>{t.plan.title}</h2>
        {steps.length === 0 ? (
          <p className="mt-2 text-[14px] leading-relaxed text-dark">{t.plan.allGood}</p>
        ) : (
          <>
            <p className="mt-1 text-[14px] text-muted">{t.plan.body}</p>
            <ol className="mt-4 divide-y divide-light-blue">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3 py-4 last:pb-0">
                  <span aria-hidden="true" className="font-mono text-[18px] font-bold text-primary">{i + 1}</span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h3 className="text-[15px] font-bold text-dark">{step.title}</h3>
                    <p className="text-[14px] leading-relaxed text-dark">{step.body}</p>
                    <dl className="flex flex-wrap gap-x-6 gap-y-2 rounded-[10px] bg-page-bg p-3">
                      {step.facts.map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-[13px] text-muted">{label}</dt>
                          <dd className="text-[15px] font-bold text-primary">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="text-[14px] font-semibold text-dark">{step.tip}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </>
  );
}

export function HealthCheckResult({
  answers, startingPrice, onRestart, headingRef,
}: {
  answers: Answers;
  startingPrice: number | null;
  onRestart: () => void;
  headingRef: React.Ref<HTMLHeadingElement>;
}) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  const [saved, setSaved] = useState<Saved | null>(null);
  const results = computeHealthCheckResults(answers);

  return (
    <div className="bg-page-bg">
      <ScoreHero results={results} headingRef={headingRef} />
      <div className="mx-auto grid max-w-[1080px] gap-5 px-5 pb-16 pt-5 lg:grid-cols-[1.2fr_1fr] lg:items-start lg:pt-8">
        <Ratios answers={answers} results={results} />
        <div className="flex flex-col gap-5">
          {saved
            ? <Plan answers={answers} results={results} saved={saved} />
            : <ContactForm answers={answers} onSaved={setSaved} />}

          <section className="flex flex-col gap-3 rounded-2xl bg-navy p-5 text-white sm:p-7">
            <h2 className="text-[18px] font-semibold leading-snug">{t.consult.title}</h2>
            <p className="text-[14px] leading-relaxed text-light-blue">
              {t.consult.body}
              {startingPrice !== null && ` ${t.consult.from(fullRupiah(startingPrice, lang))}`}
            </p>
            <Link
              href="/konsultasi/booking"
              className="flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-center text-[15px] font-semibold text-primary hover:bg-light-blue"
            >
              {t.consult.cta}
            </Link>
          </section>

          <p className="text-[13px] leading-relaxed text-muted">{t.plan.disclaimer}</p>
          <button type="button" onClick={onRestart} className="min-h-11 text-[14px] font-semibold text-primary hover:underline">
            {t.results.restart}
          </button>
        </div>
      </div>
    </div>
  );
}
