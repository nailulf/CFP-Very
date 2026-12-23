import type { BookingForm, BookingStep } from './types';

// The unfinished form, kept for this browser tab only, so a refresh or a trip to
// the payment page and back doesn't make the customer retype everything.
const KEY = 'cfp-booking-draft';

export type BookingDraft = { step: BookingStep; form: BookingForm };

/**
 * Turn stored text back into a draft. A schedule that is no longer offered is
 * dropped, and the customer returns to the step that asks for it.
 */
export function parseDraft(
  raw: string | null,
  empty: BookingForm,
  packageIds: string[],
  slotsByDate: Record<string, string[]>,
): BookingDraft | null {
  if (!raw) return null;
  let stored: { step?: unknown; form?: Record<string, unknown> };
  try {
    stored = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!stored || typeof stored.form !== 'object' || stored.form === null) return null;

  const form = { ...empty };
  for (const key of Object.keys(empty) as (keyof BookingForm)[]) {
    const value = stored.form[key];
    if (typeof value === 'string') form[key] = value;
  }
  if (!packageIds.includes(form.packageId)) form.packageId = '';
  if (!slotsByDate[form.date]?.length) form.date = '';
  if (!slotsByDate[form.date]?.includes(form.timeSlot)) form.timeSlot = '';

  const scheduled = Boolean(form.packageId && form.date && form.timeSlot);
  const step = scheduled && (stored.step === 'details' || stored.step === 'confirm') ? stored.step : 'schedule';
  return { step, form };
}

export function readDraft(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null; // storage blocked: the form simply isn't remembered
  }
}

export function saveDraft(draft: BookingDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // storage blocked or full: the form simply isn't remembered
  }
}
