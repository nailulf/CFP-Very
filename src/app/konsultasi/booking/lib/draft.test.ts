import { describe, it, expect } from 'vitest';
import { parseDraft } from './draft';
import { EMPTY_BOOKING } from './types';

const SLOTS = { '2099-01-05': ['10:00', '13:00'] };
const FORM = { ...EMPTY_BOOKING, packageId: 'family', date: '2099-01-05', timeSlot: '10:00', name: 'Ann', email: 'a@x.com' };
const parse = (value: unknown) => parseDraft(JSON.stringify(value), EMPTY_BOOKING, ['starter', 'family'], SLOTS);

describe('parseDraft', () => {
  it('restores the form and the step', () => {
    expect(parse({ step: 'confirm', form: FORM })).toEqual({ step: 'confirm', form: FORM });
  });

  it('drops a time that is gone but keeps the customer details', () => {
    const draft = parse({ step: 'confirm', form: { ...FORM, timeSlot: '15:00' } });
    expect(draft).toEqual({ step: 'schedule', form: { ...FORM, timeSlot: '' } });
  });

  it('drops a date that is gone, along with its time', () => {
    const draft = parse({ step: 'details', form: { ...FORM, date: '2099-01-06' } });
    expect(draft).toEqual({ step: 'schedule', form: { ...FORM, date: '', timeSlot: '' } });
  });

  it('ignores unknown packages, wrong types and broken text', () => {
    expect(parse({ step: 'details', form: { ...FORM, packageId: 'gold', name: 5 } })?.form).toMatchObject({ packageId: '', name: '' });
    expect(parseDraft('{oops', EMPTY_BOOKING, [], SLOTS)).toBeNull();
    expect(parseDraft('null', EMPTY_BOOKING, [], SLOTS)).toBeNull();
    expect(parseDraft(null, EMPTY_BOOKING, [], SLOTS)).toBeNull();
  });
});
