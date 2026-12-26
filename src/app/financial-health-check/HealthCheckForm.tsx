'use client';

import { useEffect, useRef, useState } from 'react';
import { useLang } from '@/lib/lang-context';
import { ContactStep, EMPTY_CONTACT, type Delivery } from './ContactStep';
import { ChoiceField, MoneyField } from './fields';
import { HealthCheckResult } from './HealthCheckResult';
import { STRINGS } from './lib/strings';
import { HEALTH_INSURANCES, JOB_STATUSES, MARITAL_STATUSES, type Answers } from './lib/types';

/** Choices start empty; the visitor has to pick them. */
type Draft = Omit<Answers, 'maritalStatus' | 'dependents' | 'jobStatus' | 'healthInsurance' | 'hasLifeInsurance'> & {
  [K in 'maritalStatus' | 'dependents' | 'jobStatus' | 'healthInsurance' | 'hasLifeInsurance']: Answers[K] | null;
};
type Errors = Partial<Record<keyof Answers, 'required' | 'amount' | 'savings'>>;

const EMPTY: Draft = {
  maritalStatus: null, dependents: null, jobStatus: null,
  income: 0, livingCosts: 0, debtPayment: 0, monthlySavings: 0,
  cash: 0, investments: 0, otherAssets: 0, debts: 0,
  healthInsurance: null, hasLifeInsurance: null, lifeCoverage: 0,
};
const PROTECTION_STEP = 4;
const CONTACT_STEP = 5;

function validate(step: number, d: Draft): Errors {
  const errors: Errors = {};
  if (step === 1) {
    for (const key of ['maritalStatus', 'dependents', 'jobStatus'] as const) {
      if (d[key] === null) errors[key] = 'required';
    }
  }
  if (step === 2) {
    if (d.income === 0) errors.income = 'amount';
    if (d.livingCosts === 0) errors.livingCosts = 'amount';
    if (d.income > 0 && d.monthlySavings > d.income) errors.monthlySavings = 'savings';
  }
  if (step === PROTECTION_STEP) {
    for (const key of ['healthInsurance', 'hasLifeInsurance'] as const) {
      if (d[key] === null) errors[key] = 'required';
    }
    if (d.hasLifeInsurance && d.lifeCoverage === 0) errors.lifeCoverage = 'amount';
  }
  return errors;
}

export default function HealthCheckForm({ startingPrice }: { startingPrice: number | null }) {
  const { lang } = useLang();
  const t = STRINGS[lang];
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const submitted = useRef(false);

  // After a step change, start the reader at the top of the new step.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, delivery]);

  useEffect(() => {
    if (!submitted.current) return;
    submitted.current = false;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby$="-error"] input')?.focus();
  }, [errors]);

  const set = <K extends keyof Draft>(key: K) => (value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const field = (key: keyof Answers) => {
    const error = errors[key];
    return { ...t.fields[key], error: error && t.errors[error] };
  };
  const money = (key: 'income' | 'livingCosts' | 'debtPayment' | 'monthlySavings' | 'cash' | 'investments' | 'otherAssets' | 'debts' | 'lifeCoverage') => (
    <MoneyField {...field(key)} value={draft[key]} onChange={set(key)} />
  );
  const options = <T extends string>(values: readonly T[], labels: Record<T, string>) =>
    values.map((value) => ({ value, label: labels[value] }));

  function goTo(next: number) {
    moved.current = true;
    setErrors({});
    setStep(next);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(step, draft);
    submitted.current = true;
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    goTo(step + 1);
  }

  function restart() {
    setDraft(EMPTY);
    setDelivery(null);
    goTo(1);
  }

  // Complete by the contact step: every step before it was checked on the way.
  const answers = { ...draft, lifeCoverage: draft.hasLifeInsurance ? draft.lifeCoverage : 0 } as Answers;

  if (delivery) {
    return (
      <HealthCheckResult
        answers={answers}
        delivery={delivery}
        startingPrice={startingPrice}
        onRestart={restart}
        headingRef={headingRef}
      />
    );
  }

  const { title, body } = t.steps[step - 1];
  return (
    <section className="min-h-screen bg-page-bg px-5 pb-16 pt-24 sm:pt-28">
      <div className="mx-auto flex max-w-[600px] flex-col gap-5">
        {step === 1 && (
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-extrabold leading-[1.15] tracking-[-0.8px] text-dark sm:text-[40px] sm:tracking-[-1px]">
              {t.intro.title}
            </h1>
            <p className="text-[16px] font-medium text-dark">{t.intro.body}</p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex gap-1.5" aria-hidden="true">
            {t.steps.map((s, i) => (
              <div key={s.title} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-amber' : 'bg-light-blue'}`} />
            ))}
          </div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[1.5px] text-primary">{t.progress(step)}</p>
        </div>

        {step === CONTACT_STEP ? (
          <ContactStep
            answers={answers}
            details={contact}
            onDetailsChange={setContact}
            onBack={() => goTo(step - 1)}
            onDone={(result) => {
              moved.current = true;
              setDelivery(result);
            }}
            headingRef={headingRef}
          />
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-5 rounded-2xl border border-light-blue bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-7">
              <div className="flex flex-col gap-1">
                <h2 ref={headingRef} tabIndex={-1} className="text-[22px] font-extrabold tracking-[-0.5px] text-dark outline-none">
                  {title}
                </h2>
                <p className="text-[14px] text-muted">{body}</p>
              </div>

              {step === 1 && (
                <>
                  <ChoiceField
                    {...field('maritalStatus')}
                    value={draft.maritalStatus}
                    options={options(MARITAL_STATUSES, t.marital)}
                    onChange={set('maritalStatus')}
                  />
                  <ChoiceField
                    {...field('dependents')}
                    value={draft.dependents}
                    options={[0, 1, 2, 3, 4].map((n) => ({ value: n, label: n === 4 ? '4+' : String(n) }))}
                    onChange={set('dependents')}
                  />
                  <ChoiceField
                    {...field('jobStatus')}
                    value={draft.jobStatus}
                    options={options(JOB_STATUSES, t.job)}
                    onChange={set('jobStatus')}
                  />
                </>
              )}
              {step === 2 && (
                <>
                  {money('income')}
                  {money('livingCosts')}
                  {money('debtPayment')}
                  {money('monthlySavings')}
                </>
              )}
              {step === 3 && (
                <>
                  {money('cash')}
                  {money('investments')}
                  {money('otherAssets')}
                  {money('debts')}
                </>
              )}
              {step === 4 && (
                <>
                  <ChoiceField
                    {...field('healthInsurance')}
                    value={draft.healthInsurance}
                    options={options(HEALTH_INSURANCES, t.health)}
                    onChange={set('healthInsurance')}
                  />
                  <ChoiceField
                    {...field('hasLifeInsurance')}
                    value={draft.hasLifeInsurance}
                    options={[{ value: true, label: t.life.yes }, { value: false, label: t.life.no }]}
                    onChange={set('hasLifeInsurance')}
                  />
                  {draft.hasLifeInsurance && money('lifeCoverage')}
                </>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button type="submit" className="min-h-12 rounded-full bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-navy">
                {t.next}
              </button>
              {step > 1 && (
                <button type="button" onClick={() => goTo(step - 1)} className="min-h-11 text-[14px] font-semibold text-primary hover:underline">
                  {t.back}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
