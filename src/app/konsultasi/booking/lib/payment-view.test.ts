import { describe, it, expect } from 'vitest';
import { googleCalendarUrl, minutesLeft, pollDelay } from './payment-view';

describe('minutesLeft', () => {
  const deadline = '2099-01-05T07:40:00.000Z';
  const at = (iso: string) => minutesLeft(deadline, Date.parse(iso));

  it('rounds up while a minute or more remains', () => {
    expect(at('2099-01-05T06:40:00Z')).toBe(60);
    expect(at('2099-01-05T07:38:30Z')).toBe(2);
    expect(at('2099-01-05T07:39:00Z')).toBe(1);
  });

  it('is 0 in the last minute and after the deadline', () => {
    expect(at('2099-01-05T07:39:01Z')).toBe(0);
    expect(at('2099-01-05T08:00:00Z')).toBe(0);
  });
});

it('pollDelay slows down after about two minutes', () => {
  expect(pollDelay(0)).toBe(5_000);
  expect(pollDelay(24)).toBe(15_000);
});

it('googleCalendarUrl converts the WIB session to UTC', () => {
  const url = new URL(googleCalendarUrl({ date: '2099-01-05', time: '10:00', durationMinutes: 90, title: 'Sesi & tanya', details: 'KB-1' }));
  expect(url.searchParams.get('dates')).toBe('20990105T030000Z/20990105T043000Z');
  expect(url.searchParams.get('text')).toBe('Sesi & tanya');
});
