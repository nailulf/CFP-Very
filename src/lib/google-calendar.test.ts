import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('./google-auth', () => ({ getGoogleAccessToken: async () => 'sa' }));
vi.mock('./google-oauth', () => ({ getOwnerAccessToken: async () => 'owner', isOwnerOAuthConfigured: () => true }));
vi.mock('./customer-contact', () => ({ canContactCustomers: () => true }));

import { createBookingEvent } from './google-calendar';

const fetchMock = vi.fn();
const INPUT = {
  bookingId: 'KB-MXYZ12', date: '2099-01-05', time: '10:00', durationMinutes: 90,
  summary: 'S', description: 'D', clientEmail: 'a@x.com',
};
const json = (status: number, body: unknown) => ({
  ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body),
});
const sentId = (call: number) => JSON.parse(fetchMock.mock.calls[call][1].body).id;

beforeEach(() => {
  process.env.GOOGLE_CALENDAR_ID = 'cal';
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  delete process.env.GOOGLE_CALENDAR_ID;
  vi.unstubAllGlobals();
});

describe('createBookingEvent', () => {
  it('always uses the same valid event id for a booking', async () => {
    fetchMock.mockResolvedValue(json(200, { hangoutLink: 'https://meet/x' }));
    await createBookingEvent(INPUT);
    await createBookingEvent(INPUT);
    expect(sentId(0)).toBe(sentId(1));
    expect(sentId(0)).toMatch(/^[a-v0-9]{5,1024}$/);
  });

  it('returns the existing Meet link instead of creating a second event', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, {}))
      .mockResolvedValueOnce(json(200, { status: 'confirmed', hangoutLink: 'https://meet/first' }));
    expect((await createBookingEvent(INPUT)).meetLink).toBe('https://meet/first');
    expect(fetchMock.mock.calls[1][0]).toContain(`/events/${sentId(0)}`);
    expect(fetchMock.mock.calls[1][1].method).toBeUndefined();
  });

  it('does not hand out the link of a deleted event', async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, {}))
      .mockResolvedValueOnce(json(200, { status: 'cancelled', hangoutLink: 'https://meet/old' }));
    expect(await createBookingEvent(INPUT)).toEqual({});
  });

  it('uses a new id when an admin re-creates the event', async () => {
    fetchMock.mockResolvedValue(json(200, {}));
    await createBookingEvent(INPUT);
    await createBookingEvent({ ...INPUT, recreate: true });
    expect(sentId(1)).not.toBe(sentId(0));
    expect(sentId(1)).toMatch(/^[a-v0-9]{5,1024}$/);
  });
});
