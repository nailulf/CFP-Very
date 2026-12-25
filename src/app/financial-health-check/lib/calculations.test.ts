import { describe, expect, it } from 'vitest';
import { computeHealthCheckResults, firstSteps, ratiosByNeed } from './calculations';
import { leadSchema } from './schema';
import { ratioNote, ratioValue, rupiah, stepText } from './strings';
import { RATIO_KEYS, type Answers } from './types';

const answers: Answers = {
  maritalStatus: 'married', dependents: 1, jobStatus: 'employee',
  income: 12_000_000, livingCosts: 7_500_000, debtPayment: 2_500_000, monthlySavings: 1_500_000,
  cash: 30_000_000, investments: 15_000_000, otherAssets: 350_000_000, debts: 140_000_000,
  healthInsurance: 'bpjs', hasLifeInsurance: false, lifeCoverage: 0,
};
const healthy: Answers = {
  ...answers, debtPayment: 0, livingCosts: 5_000_000, monthlySavings: 5_000_000, cash: 60_000_000,
  investments: 500_000_000, otherAssets: 100_000_000, debts: 0,
  healthInsurance: 'bpjsPrivate', hasLifeInsurance: true, lifeCoverage: 1_440_000_000,
};
const steps = (a: Answers) => firstSteps(a, computeHealthCheckResults(a));

describe('computeHealthCheckResults', () => {
  it('scores a typical family', () => {
    const { ratios, overallScore, overallLevel } = computeHealthCheckResults(answers);
    expect(overallScore).toBeCloseTo(58.15);
    expect(overallLevel).toBe('fair');
    expect(ratios.emergencyFund).toMatchObject({ value: 3, status: 'red' });
    expect(ratios.savingRatio).toMatchObject({ value: 12.5, status: 'yellow' });
    expect(ratios.debtServiceRatio.status).toBe('green');
    expect(ratios.solvencyRatio.status).toBe('green');
    expect(ratios.assetNetWorthRatio.status).toBe('red');
    expect(ratios.debtAssetRatio.status).toBe('yellow');
    expect(ratios.insuranceCoverage).toMatchObject({ value: 1, status: 'red' });
  });

  it('gives 100 when every ratio is healthy', () => {
    expect(computeHealthCheckResults(healthy).overallScore).toBeCloseTo(100);
  });

  it('marks asset ratios as unknown without assets', () => {
    const { ratios } = computeHealthCheckResults({ ...answers, cash: 0, investments: 0, otherAssets: 0 });
    expect(ratios.solvencyRatio.value).toBeNull();
    expect(ratios.debtAssetRatio.value).toBeNull();
  });
});

describe('ratiosByNeed', () => {
  it('lists the weakest first', () => {
    expect(ratiosByNeed(computeHealthCheckResults(answers))).toEqual([...RATIO_KEYS]);
  });
});

describe('firstSteps', () => {
  it('puts safety before growth', () => {
    expect(steps(answers)).toEqual(['emergencyFund', 'insurance', 'savings']);
  });
  it('has nothing to fix when all is healthy', () => {
    expect(steps(healthy)).toEqual([]);
  });
  it('does not push life insurance on someone without dependents', () => {
    expect(steps({ ...answers, maritalStatus: 'single', dependents: 0 })).not.toContain('insurance');
    expect(steps({ ...answers, maritalStatus: 'single', dependents: 0, healthInsurance: 'none' })).toContain('insurance');
  });
});

describe('text', () => {
  it('writes amounts the way people say them', () => {
    expect(rupiah(1_440_000_000, 'id')).toBe('Rp1,44 miliar');
    expect(rupiah(1_440_000_000, 'en')).toBe('Rp1.44 billion');
    expect(rupiah(999_999, 'id')).toBe('Rp1 juta');
    expect(rupiah(0, 'id')).toBe('Rp0');
    expect(rupiah(-5_000_000, 'id')).toBe('-Rp5 juta');
  });

  it('explains each ratio and step with the visitor’s numbers', () => {
    const { ratios } = computeHealthCheckResults(answers);
    expect(ratioValue('emergencyFund', answers, ratios.emergencyFund, 'id')).toBe('3,0 bulan');
    expect(ratioNote('emergencyFund', answers, ratios.emergencyFund, 'id')).toBe('Kurang Rp60 juta dari target');
    expect(ratioNote('savingRatio', answers, ratios.savingRatio, 'en')).toBe('Rp900 thousand short each month');
    expect(stepText('insurance', answers, 'id').facts).toContainEqual(['Patokan', 'Rp1,44 miliar']);
  });
});

describe('leadSchema', () => {
  const lead = { contact: { name: 'Rina', email: 'Rina@Example.com', phone: '' }, consent: true, lang: 'id', answers };

  it('accepts a complete lead', () => {
    expect(leadSchema.parse(lead).contact.email).toBe('rina@example.com');
  });
  it('needs consent', () => {
    expect(leadSchema.safeParse({ ...lead, consent: false }).success).toBe(false);
  });
  it('strips a leading formula character from the name', () => {
    const contact = { ...lead.contact, name: '=HYPERLINK("x")' };
    expect(leadSchema.parse({ ...lead, contact }).contact.name).toBe('HYPERLINK("x")');
  });
  it('rejects bad emails, phones and amounts', () => {
    const bad = (contact: object) => leadSchema.safeParse({ ...lead, contact: { ...lead.contact, ...contact } }).success;
    expect(bad({ email: '=a@b.co' })).toBe(false);
    expect(bad({ phone: '=1+1' })).toBe(false);
    expect(leadSchema.safeParse({ ...lead, answers: { ...answers, income: -1 } }).success).toBe(false);
  });
});
