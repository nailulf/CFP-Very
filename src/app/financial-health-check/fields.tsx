'use client';

import { useId } from 'react';

const inputStyle =
  'h-12 w-full rounded-[10px] border border-[#CBDCEA] bg-[#F5F8FC] px-3.5 text-[16px] text-dark focus:border-warning focus:outline-none focus:ring-2 focus:ring-warning/30 aria-[invalid=true]:border-error';

function Hint({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} className="text-[13px] leading-snug text-muted">{children}</p> : null;
}

function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} className="text-[13px] font-medium text-error">{children}</p> : null;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

const describedBy = (id: string, { hint, error }: FieldProps) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

export function MoneyField({ value, onChange, ...field }: FieldProps & { value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold text-dark">{field.label}</label>
      <Hint id={`${id}-hint`}>{field.hint}</Hint>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] text-muted">Rp</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={value ? value.toLocaleString('id-ID') : ''}
          // Thirteen digits is Rp9 trillion, the most the server accepts.
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 13)))}
          aria-invalid={Boolean(field.error)}
          aria-describedby={describedBy(id, field)}
          className={`${inputStyle} pl-10`}
        />
      </div>
      <FieldError id={`${id}-error`}>{field.error}</FieldError>
    </div>
  );
}

export function TextField({
  value, onChange, ...props
}: FieldProps & {
  value: string;
  onChange: (v: string) => void;
  type: 'text' | 'email' | 'tel';
  autoComplete: string;
  maxLength: number;
}) {
  const id = useId();
  const { label, hint, error, ...input } = props;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-semibold text-dark">{label}</label>
      <Hint id={`${id}-hint`}>{hint}</Hint>
      <input
        id={id}
        {...input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, { label, hint, error })}
        className={inputStyle}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function ChoiceField<T extends string | number | boolean>({
  value, options, onChange, ...field
}: FieldProps & { value: T | null; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={describedBy(id, field)}>
      <legend className="mb-2 text-[14px] font-semibold text-dark">{field.label}</legend>
      <Hint id={`${id}-hint`}>{field.hint}</Hint>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={String(option.value)}
            className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-[#CBDCEA] bg-white px-4 text-[14px] font-semibold text-dark transition-colors hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2"
          >
            <input
              type="radio"
              name={id}
              className="sr-only"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`}>{field.error}</FieldError>
    </fieldset>
  );
}
