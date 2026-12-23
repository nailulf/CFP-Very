import { slotIntervalUTC } from './availability';

/** Whole minutes until the deadline, rounded up; 0 once under a minute remains. */
export function minutesLeft(deadline: string, nowMs: number): number {
  const ms = Date.parse(deadline) - nowMs;
  return ms < 60_000 ? 0 : Math.ceil(ms / 60_000);
}

/**
 * Wait before the next status check. Quick at first, when a payment is most likely
 * to land, then slower: each check reads the Order sheet and calls Mayar.
 */
export function pollDelay(checksDone: number): number {
  return checksDone < 24 ? 5_000 : 15_000;
}

/** A pre-filled Google Calendar event for a WIB session. */
export function googleCalendarUrl(input: {
  date: string;
  time: string;
  durationMinutes: number;
  title: string;
  details: string;
}): string {
  const { startMs, endMs } = slotIntervalUTC(input.date, input.time, input.durationMinutes);
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: input.title,
    dates: `${stamp(startMs)}/${stamp(endMs)}`,
    details: input.details,
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
