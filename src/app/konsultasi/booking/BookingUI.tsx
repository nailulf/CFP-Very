'use client';
import React from 'react';
import { Check } from 'lucide-react';
import { useLang } from '@/lib/lang-context';
import { translations } from '@/lib/translations';

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2';
const button = `inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 text-center text-[16px] font-semibold transition disabled:opacity-60 ${focusRing}`;

export const primaryButton = `${button} bg-primary text-white hover:bg-navy`;
export const payButton = `${button} bg-amber text-dark shadow-[0_8px_20px_rgba(247,157,53,0.35)] hover:brightness-105`;
export const outlineButton = `${button} border border-primary bg-white text-primary hover:bg-tint-blue`;
export const textLink = `inline-flex min-h-11 items-center justify-center rounded text-[14px] font-semibold text-primary underline underline-offset-2 ${focusRing}`;
export const card = 'rounded-2xl border border-light-blue bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7';

const STEPS = ['schedule', 'payment', 'done'] as const;

/** Schedule → Payment → Confirmation, shared by the booking form and the status page. */
export function BookingSteps({ current }: { current: (typeof STEPS)[number] }) {
  const { lang } = useLang();
  const t = translations[lang].konsultasi.booking.steps;
  const at = STEPS.indexOf(current);
  return (
    <ol className="mx-auto flex w-full max-w-xl gap-2">
      {STEPS.map((s, i) => (
        <li
          key={s}
          aria-current={i === at ? 'step' : undefined}
          className={`flex h-9 flex-1 items-center justify-center gap-1 rounded-full text-[13px] ${i === at ? 'bg-primary font-semibold text-white' : i < at ? 'bg-light-blue font-medium text-primary' : 'bg-white font-medium text-muted'}`}
        >
          {i < at && <Check className="h-3.5 w-3.5 text-teal" strokeWidth={3} aria-hidden="true" />}
          {t[s]}
        </li>
      ))}
    </ol>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h1 className="text-[24px] font-extrabold leading-tight text-dark">{title}</h1>
      {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
    </div>
  );
}

export function SummaryList({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <dl className="flex flex-col gap-3 text-[15px]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="shrink-0 text-muted">{label}</dt>
          <dd className="min-w-0 text-right font-semibold text-dark [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TotalRow({ label, amount }: { label: string; amount: string }) {
  return (
    <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-light-blue pt-4">
      <span className="text-[15px] font-semibold text-dark">{label}</span>
      <span className="text-[22px] font-extrabold text-primary">{amount}</span>
    </div>
  );
}
