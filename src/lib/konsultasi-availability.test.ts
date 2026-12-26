import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getBookedSlots = vi.fn();
vi.mock('./konsultasi-store', () => ({ getBookedSlots: () => getBookedSlots() }));
vi.mock('./google-auth', () => ({ getGoogleAccessToken: async () => 'token' }));

import { getFreeSlotsByDate, isSlotAvailable } from './konsultasi-availability';
import { BOOKING_AVAILABILITY } from './booking-availability';

// Pinned to an hourly grid so these tests don't depend on the default length.
const CONFIG = { ...BOOKING_AVAILABILITY, slotMinutes: 60 };

const CAL = 'cal@example.com';
const TODAY = new Date('2026-06-15T10:00:00+07:00');
const DATE = '2026-06-19'; // a Friday, inside the booking window
const check = () => isSlotAvailable(CONFIG, DATE, '10:00', TODAY);

function calendarReplies(body: unknown, status = 200) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));
}

beforeEach(() => {
  vi.stubEnv('GOOGLE_CALENDAR_ID', CAL);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  getBookedSlots.mockResolvedValue(new Set());
  calendarReplies({ calendars: { [CAL]: { busy: [] } } });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('isSlotAvailable', () => {
  it('accepts a free slot and rejects a calendar-busy one', async () => {
    expect(await check()).toBe(true);
    calendarReplies({
      calendars: { [CAL]: { busy: [{ start: `${DATE}T10:00:00+07:00`, end: `${DATE}T11:00:00+07:00` }] } },
    });
    expect(await check()).toBe(false);
  });

  it('throws when the calendar request fails', async () => {
    calendarReplies({}, 500);
    await expect(check()).rejects.toThrow('freeBusy failed');
  });

  it('throws when the calendar is not shared (HTTP 200 with a per-calendar error)', async () => {
    calendarReplies({ calendars: { [CAL]: { errors: [{ reason: 'notFound' }], busy: [] } } });
    await expect(check()).rejects.toThrow('notFound');
  });

  it('also blocks times that are busy in an extra calendar', async () => {
    vi.stubEnv('GOOGLE_EXTRA_CALENDAR_IDS', ' me@example.com , ');
    calendarReplies({
      calendars: {
        [CAL]: { busy: [] },
        'me@example.com': { busy: [{ start: `${DATE}T10:00:00+07:00`, end: `${DATE}T11:00:00+07:00` }] },
      },
    });
    expect(await check()).toBe(false);
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(body.items).toEqual([{ id: CAL }, { id: 'me@example.com' }]);
  });

  it('throws when an extra calendar is not shared', async () => {
    vi.stubEnv('GOOGLE_EXTRA_CALENDAR_IDS', 'me@example.com');
    calendarReplies({
      calendars: { [CAL]: { busy: [] }, 'me@example.com': { errors: [{ reason: 'notFound' }] } },
    });
    await expect(check()).rejects.toThrow('me@example.com');
  });

  it('throws when the Order sheet cannot be read', async () => {
    getBookedSlots.mockRejectedValue(new Error('sheets down'));
    await expect(check()).rejects.toThrow('sheets down');
  });

  it('skips the calendar when none is configured', async () => {
    vi.stubEnv('GOOGLE_CALENDAR_ID', '');
    calendarReplies({}, 500);
    expect(await check()).toBe(true);
  });
});

it('getFreeSlotsByDate still renders slots during a calendar outage', async () => {
  calendarReplies({}, 500);
  const slots = await getFreeSlotsByDate(CONFIG, [DATE]);
  expect(slots[DATE]).toContain('10:00');
});

it('getFreeSlotsByDate hides busy times across a year-long window', async () => {
  // Mimic Google: refuse long ranges, otherwise return events inside the range.
  const event = { start: '2027-05-07T10:30:00+07:00', end: '2027-05-07T11:30:00+07:00' };
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
    const { timeMin, timeMax } = JSON.parse(String(init.body));
    const [min, max] = [Date.parse(timeMin), Date.parse(timeMax)];
    if (max - min > 60 * 86_400_000) return new Response('timeRangeTooLong', { status: 400 });
    const busy = Date.parse(event.start) < max && Date.parse(event.end) > min ? [event] : [];
    return new Response(JSON.stringify({ calendars: { [CAL]: { busy } } }));
  }));

  const slots = await getFreeSlotsByDate(CONFIG, [DATE, '2027-05-07', '2027-06-11']);

  expect(slots['2027-05-07']).toEqual(['09:00', '12:00', '13:00', '14:00']);
  expect(slots['2027-06-11']).toContain('10:00');
});
