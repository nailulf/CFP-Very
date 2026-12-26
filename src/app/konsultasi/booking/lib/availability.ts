import type { BookingAvailability } from '@/lib/booking-availability';

/** Format a Date as a local YYYY-MM-DD string (uses the date's own calendar day). */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Dates the customer may pick, from leadTime..horizon, filtered by weekday + blackouts. */
export function getSelectableDates(config: BookingAvailability, today: Date): string[] {
  if (!config.enabled) return [];
  const blackout = new Set(config.blackoutDates);
  const out: string[] = [];
  for (let offset = config.leadTimeDays; offset <= config.horizonDays; offset++) {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    const iso = toISODate(d);
    if (!config.weekdays.includes(d.getDay())) continue;
    if (blackout.has(iso)) continue;
    out.push(iso);
  }
  return out;
}

/** Time slots (HH:mm) for a date, sized so each session ends by endHour. */
export function getSlotsForDate(config: BookingAvailability, _date: string): string[] {
  if (!config.enabled) return [];
  const slots: string[] = [];
  const startMin = config.startHour * 60;
  const endMin = config.endHour * 60;
  for (let m = startMin; m + config.slotMinutes <= endMin; m += config.slotMinutes) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    slots.push(`${hh}:${mm}`);
  }
  return slots;
}

/**
 * Calendar cells for a 'YYYY-MM' month, weeks starting Monday: ISO dates, with
 * leading nulls for the blanks before the 1st. UTC maths, so the visitor's own
 * timezone can't shift a day.
 */
export function monthCells(month: string): (string | null)[] {
  const [y, m] = month.split('-').map(Number);
  const blanks = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
}

/** Shift a 'YYYY-MM' month by whole months. */
export function addMonths(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

/** Server-side guard: is this exact date+slot currently offered? */
export function isValidSlot(
  config: BookingAvailability,
  date: string,
  timeSlot: string,
  today: Date,
): boolean {
  if (!config.enabled) return false;
  if (!getSelectableDates(config, today).includes(date)) return false;
  return getSlotsForDate(config, date).includes(timeSlot);
}

// ---------------------------------------------------------------------------
// Availability filtering: subtract already-booked + calendar-busy slots.
// All booking times are WIB (Asia/Jakarta, a fixed +07:00 with no DST).
// ---------------------------------------------------------------------------

const WIB_OFFSET = '+07:00';

/** A busy interval from Google Calendar, as ISO UTC timestamps. */
export type BusyInterval = { start: string; end: string };

/** UTC epoch-millisecond interval for a WIB slot `[start, start+slotMinutes)`. */
export function slotIntervalUTC(
  date: string,
  time: string,
  slotMinutes: number,
): { startMs: number; endMs: number } {
  const startMs = Date.parse(`${date}T${time}:00${WIB_OFFSET}`);
  return { startMs, endMs: startMs + slotMinutes * 60_000 };
}

/**
 * Parse an "Order" sheet Booking Date cell into normalized date + 24h time.
 * Handles "2026-06-18 10:00" (24h) and legacy "2026-05-15 1:00 PM" (12h).
 * Returns null when the cell can't be confidently parsed.
 */
export function parseBookingDateCell(cell: string): { date: string; time: string } | null {
  if (!cell) return null;
  const trimmed = cell.trim();
  const m = trimmed.match(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?/,
  );
  if (!m) return null;
  const [, date, hStr, min, ampm] = m;
  let hour = Number(hStr);
  if (ampm) {
    const isPM = ampm.toLowerCase() === 'pm';
    if (hour === 12) hour = isPM ? 12 : 0;
    else if (isPM) hour += 12;
  }
  if (hour > 23 || Number(min) > 59) return null;
  return { date, time: `${String(hour).padStart(2, '0')}:${min}` };
}

/** Key used to match a booking against a generated slot. */
export function slotKey(date: string, time: string): string {
  return `${date} ${time}`;
}

/**
 * From the config-generated slots for one date, drop any that are already
 * booked or overlap a calendar busy interval. Pure — no I/O.
 *
 * Bookings are stored by start time only, so each is assumed to last
 * slotMinutes. Comparing intervals rather than start times keeps bookings made
 * under a previous session length (off the current grid) from being overlapped.
 */
export function filterFreeSlots(
  slots: string[],
  date: string,
  slotMinutes: number,
  bookedSet: Set<string>,
  busy: BusyInterval[],
): string[] {
  const taken = busy.map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
  for (const key of bookedSet) {
    const [bookedDate, bookedTime] = key.split(' ');
    if (bookedDate !== date) continue;
    const { startMs, endMs } = slotIntervalUTC(bookedDate, bookedTime, slotMinutes);
    taken.push({ start: startMs, end: endMs });
  }
  return slots.filter((time) => {
    const { startMs, endMs } = slotIntervalUTC(date, time, slotMinutes);
    // Half-open overlap: touching boundaries do not conflict.
    return !taken.some((b) => startMs < b.end && endMs > b.start);
  });
}
