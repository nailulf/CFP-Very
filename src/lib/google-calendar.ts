import 'server-only';
import { getGoogleAccessToken } from './google-auth';
import { getOwnerAccessToken, isOwnerOAuthConfigured } from './google-oauth';
import { canContactCustomers } from './customer-contact';
import type { BusyInterval } from '@/app/konsultasi/booking/lib/availability';

const FREEBUSY_URL = 'https://www.googleapis.com/calendar/v3/freeBusy';
const CALENDAR_TZ = 'Asia/Jakarta';

// The consultant who hosts every session — auto-added to each event as an attendee
// (so it lands on her calendar with the Meet link). Override via env if needed.
const HOST_EMAIL = process.env.KONSULTASI_HOST_EMAIL || 'adityacleverina@gmail.com';

/**
 * Calendars whose events block booking times: the booking calendar itself plus
 * any in GOOGLE_EXTRA_CALENDAR_IDS (comma-separated, read-only — bookings are
 * only ever written to GOOGLE_CALENDAR_ID).
 */
function busyCalendarIds(): string[] {
  const extra = (process.env.GOOGLE_EXTRA_CALENDAR_IDS ?? '').split(',');
  const ids = [process.env.GOOGLE_CALENDAR_ID ?? '', ...extra].map((id) => id.trim());
  return [...new Set(ids.filter(Boolean))];
}

/**
 * Busy intervals across all those calendars between two ISO timestamps.
 *
 * Returns [] when no calendar is configured (feature off). Throws when any
 * calendar is configured but can't be read, so callers can tell "nothing busy"
 * from "don't know" — the submit-time check must never treat the latter as free.
 */
export async function getCalendarBusy(
  timeMinISO: string,
  timeMaxISO: string,
): Promise<BusyInterval[]> {
  const calendarIds = busyCalendarIds();
  if (calendarIds.length === 0) return [];

  const token = await getGoogleAccessToken();
  const perChunk = await Promise.all(
    splitTimeRange(timeMinISO, timeMaxISO).map(([min, max]) => queryBusy(token, calendarIds, min, max)),
  );
  return perChunk.flat();
}

// Google rejects long freeBusy ranges with 400 `timeRangeTooLong`, and the
// booking window (horizonDays) is admin-editable, so always ask in short pieces.
const MAX_RANGE_MS = 30 * 24 * 60 * 60 * 1000;

function splitTimeRange(minISO: string, maxISO: string): [string, string][] {
  const end = Date.parse(maxISO);
  const ranges: [string, string][] = [];
  for (let start = Date.parse(minISO); start < end; start += MAX_RANGE_MS) {
    ranges.push([
      new Date(start).toISOString(),
      new Date(Math.min(start + MAX_RANGE_MS, end)).toISOString(),
    ]);
  }
  return ranges;
}

async function queryBusy(
  token: string,
  calendarIds: string[],
  timeMin: string,
  timeMax: string,
): Promise<BusyInterval[]> {
  const res = await fetch(FREEBUSY_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify({ timeMin, timeMax, items: calendarIds.map((id) => ({ id })) }),
  });
  if (!res.ok) {
    throw new Error(`Calendar freeBusy failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as {
    calendars?: Record<string, { busy?: BusyInterval[]; errors?: { reason?: string }[] }>;
  };
  // A calendar that isn't shared with the service account comes back as HTTP 200
  // with a per-calendar error and an empty `busy` — not as a failed request.
  return calendarIds.flatMap((id) => {
    const calendar = data.calendars?.[id];
    if (!calendar || calendar.errors?.length) {
      throw new Error(
        `Calendar freeBusy cannot read calendar "${id}" (${calendar?.errors?.[0]?.reason ?? 'missing from response'})`,
      );
    }
    return calendar.busy ?? [];
  });
}

export type BookingEventInput = {
  bookingId: string;
  /** Admin asked for a new event although one may already exist. */
  recreate?: boolean;
  /** 'YYYY-MM-DD' (WIB). */
  date: string;
  /** 'HH:mm' (WIB). */
  time: string;
  durationMinutes: number;
  summary: string;
  description: string;
  clientEmail: string;
};

export type BookingEventResult = { meetLink?: string; htmlLink?: string };

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** End time 'HH:mm' (WIB) for a slot, clamped to same-day (sessions are < a day). */
function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

/**
 * A fixed event id per booking, so Google itself refuses a second event (and a
 * second invite) when two payment notifications race. Event ids allow only a–v
 * and digits, hence the hex. A deliberate re-create gets an id of its own.
 */
function eventId(bookingId: string, recreate = false): string {
  const id = `kb${Buffer.from(bookingId).toString('hex')}`;
  return recreate ? `${id}r${Date.now().toString(32)}` : id;
}

/**
 * Create a calendar event as the owner (OAuth), with a Google Meet link and the
 * client invited (Google sends a native cross-provider invite). Best-effort:
 * returns {} when OAuth isn't configured or the API errors, so booking never fails.
 */
export async function createBookingEvent(input: BookingEventInput): Promise<BookingEventResult> {
  if (!canContactCustomers()) {
    console.warn('createBookingEvent skipped: customer contact is off outside production.');
    return {};
  }
  const calendarId = process.env.GOOGLE_CALENDAR_ID;
  if (!calendarId || !isOwnerOAuthConfigured()) {
    // Say so out loud: a paid booking silently getting no invite is the kind of
    // thing that goes unnoticed for days otherwise.
    console.warn(
      'createBookingEvent skipped: ' +
        (!calendarId ? 'GOOGLE_CALENDAR_ID is unset' : 'GOOGLE_OAUTH_* is not configured') +
        ' — no Calendar event or invite for this booking.',
    );
    return {};
  }

  try {
    const token = await getOwnerAccessToken();
    const endTime = addMinutes(input.time, input.durationMinutes);
    const attendees: { email: string; responseStatus?: string }[] = [{ email: input.clientEmail }];
    if (HOST_EMAIL && HOST_EMAIL.toLowerCase() !== input.clientEmail.toLowerCase()) {
      attendees.push({ email: HOST_EMAIL, responseStatus: 'accepted' });
    }
    const id = eventId(input.bookingId, input.recreate);
    const body = {
      id,
      summary: input.summary,
      description: input.description,
      start: { dateTime: `${input.date}T${input.time}:00`, timeZone: CALENDAR_TZ },
      end: { dateTime: `${input.date}T${endTime}:00`, timeZone: CALENDAR_TZ },
      attendees,
      conferenceData: {
        createRequest: {
          requestId: `kb-${input.date}-${input.time}-${input.clientEmail}`,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    };
    const eventsUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;
    let res = await fetch(`${eventsUrl}?conferenceDataVersion=1&sendUpdates=all`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.status === 409) {
      // Already created for this booking: read it back instead of inviting twice.
      res = await fetch(`${eventsUrl}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
    }
    if (!res.ok) {
      // 403/404 here is a configuration mismatch, not an outage: the account
      // behind GOOGLE_OAUTH_REFRESH_TOKEN must own (or hold write access to)
      // GOOGLE_CALENDAR_ID. Name both, or the failure reads as a generic blip.
      const hint =
        res.status === 404 || res.status === 403
          ? ` — the GOOGLE_OAUTH_REFRESH_TOKEN account cannot write to GOOGLE_CALENDAR_ID "${calendarId}";` +
            ' they must be the same Google account (or the calendar shared with it)'
          : '';
      throw new Error(`Calendar event request failed (${res.status})${hint}: ${await res.text()}`);
    }
    const ev = (await res.json()) as {
      hangoutLink?: string;
      htmlLink?: string;
      status?: string;
      conferenceData?: { entryPoints?: { entryPointType?: string; uri?: string }[] };
    };
    if (ev.status === 'cancelled') {
      console.warn(`Calendar event for ${input.bookingId} was deleted; re-create it from the admin page.`);
      return {};
    }
    const meetLink =
      ev.hangoutLink ??
      ev.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri;
    return { meetLink, htmlLink: ev.htmlLink };
  } catch (error) {
    console.error('createBookingEvent error (booking still succeeds):', error);
    return {};
  }
}
