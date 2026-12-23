import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getBookedSlots = vi.fn();
vi.mock('./konsultasi-store', () => ({ getBookedSlots: () => getBookedSlots() }));
vi.mock('./google-auth', () => ({ getGoogleAccessToken: async () => 'token' }));

import { getFreeSlotsByDate, isSlotAvailable } from './konsultasi-availability';
import { BOOKING_AVAILABILITY } from './booking-availability';

const CAL = 'cal@example.com';
const TODAY = new Date('2026-06-15T10:00:00+07:00');
const DATE = '2026-06-19'; // a Friday, inside the booking window
const check = () => isSlotAvailable(BOOKING_AVAILABILITY, DATE, '10:00', TODAY);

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
  const slots = await getFreeSlotsByDate(BOOKING_AVAILABILITY, [DATE]);
  expect(slots[DATE]).toContain('10:00');
});
