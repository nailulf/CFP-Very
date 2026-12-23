import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { isMailerConfigured } from './mailer';
import { createBookingEvent } from './google-calendar';

const EVENT = {
  bookingId: 'KB-TEST1',
  date: '2026-06-19', time: '10:00', durationMinutes: 60,
  summary: 's', description: 'd', clientEmail: 'client@example.com',
};
const fetchMock = vi.fn();

beforeEach(() => {
  for (const k of ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'GOOGLE_CALENDAR_ID',
    'GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET', 'GOOGLE_OAUTH_REFRESH_TOKEN']) vi.stubEnv(k, 'x');
  vi.stubEnv('ALLOW_CUSTOMER_CONTACT', '');
  fetchMock.mockReset().mockImplementation(async () =>
    new Response(JSON.stringify({ access_token: 't', expires_in: 3600, hangoutLink: 'https://meet/x' })));
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('sends no mail or invites in development, even when fully configured', async () => {
  vi.stubEnv('NODE_ENV', 'development');
  expect(isMailerConfigured()).toBe(false);
  expect(await createBookingEvent(EVENT)).toEqual({});
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each([['production', ''], ['development', 'true']])(
  'contacts customers with NODE_ENV=%s and ALLOW_CUSTOMER_CONTACT=%s',
  async (nodeEnv, allow) => {
    vi.stubEnv('NODE_ENV', nodeEnv);
    vi.stubEnv('ALLOW_CUSTOMER_CONTACT', allow);
    expect(isMailerConfigured()).toBe(true);
    expect((await createBookingEvent(EVENT)).meetLink).toBe('https://meet/x');
  },
);
