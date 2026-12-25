import {
  RATIO_KEYS,
  type Answers,
  type HealthCheckResults,
  type OverallLevel,
  type RatioKey,
  type RatioResult,
  type RatioStatus,
} from './types';

const SCORES: Record<RatioStatus, number> = { green: 100, yellow: 60, red: 25 };

const WEIGHTS: Record<RatioKey, number> = {
  emergencyFund: 0.18,
  savingRatio: 0.18,
  debtServiceRatio: 0.18,
  solvencyRatio: 0.15,
  assetNetWorthRatio: 0.1,
  debtAssetRatio: 0.06,
  insuranceCoverage: 0.15,
};

/** Life cover is considered enough at this many times a year's income. */
const LIFE_COVER_YEARS = 10;

const result = (value: number | null, status: RatioStatus): RatioResult => ({
  value,
  status,
  score: SCORES[status],
});
const NOT_ENOUGH_DATA = result(null, 'red');

/** For ratios where more is better. */
const atLeast = (value: number, green: number, yellow: number): RatioStatus =>
  value >= green ? 'green' : value >= yellow ? 'yellow' : 'red';
/** For ratios where less is better. */
const below = (value: number, green: number, yellow: number): RatioStatus =>
  value < green ? 'green' : value <= yellow ? 'yellow' : 'red';

export const monthlyExpenses = (a: Answers) => a.livingCosts + a.debtPayment;
export const totalAssets = (a: Answers) => a.cash + a.investments + a.otherAssets;
export const netWorth = (a: Answers) => totalAssets(a) - a.debts;
export const lifeCoverTarget = (a: Answers) => a.income * 12 * LIFE_COVER_YEARS;

/** Months of expenses the emergency fund should cover. */
export function emergencyFundTarget(a: Answers): { green: number; yellow: number } {
  if (a.jobStatus === 'freelancer' || a.jobStatus === 'business') return { green: 12, yellow: 6 };
  if (a.maritalStatus === 'married' || a.dependents > 0) return { green: 9, yellow: 6 };
  return { green: 6, yellow: 3 };
}

function emergencyFund(a: Answers): RatioResult {
  const expenses = monthlyExpenses(a);
  if (expenses === 0) return NOT_ENOUGH_DATA;
  const months = a.cash / expenses;
  const target = emergencyFundTarget(a);
  return result(months, atLeast(months, target.green, target.yellow));
}

function savingRatio(a: Answers): RatioResult {
  if (a.income === 0) return NOT_ENOUGH_DATA;
  const ratio = (a.monthlySavings / a.income) * 100;
  return result(ratio, atLeast(ratio, 20, 10));
}

function debtServiceRatio(a: Answers): RatioResult {
  if (a.income === 0) return NOT_ENOUGH_DATA;
  const ratio = (a.debtPayment / a.income) * 100;
  return result(ratio, below(ratio, 30, 40));
}

function solvencyRatio(a: Answers): RatioResult {
  const assets = totalAssets(a);
  if (assets === 0) return NOT_ENOUGH_DATA;
  const ratio = (netWorth(a) / assets) * 100;
  return result(ratio, atLeast(ratio, 50, 20));
}

function assetNetWorthRatio(a: Answers): RatioResult {
  if (totalAssets(a) === 0) return NOT_ENOUGH_DATA;
  const worth = netWorth(a);
  if (worth <= 0) return result(0, 'red');
  const ratio = (a.investments / worth) * 100;
  return result(ratio, atLeast(ratio, 50, 20));
}

function debtAssetRatio(a: Answers): RatioResult {
  const assets = totalAssets(a);
  if (assets === 0) return NOT_ENOUGH_DATA;
  const ratio = (a.debts / assets) * 100;
  return result(ratio, below(ratio, 30, 50));
}

function insuranceCoverage(a: Answers): RatioResult {
  const health = a.healthInsurance === 'bpjsPrivate' ? 2 : a.healthInsurance === 'none' ? 0 : 1;
  const enoughLife = a.income > 0 && a.lifeCoverage >= lifeCoverTarget(a);
  const life = !a.hasLifeInsurance ? 0 : enoughLife ? 2 : 1;
  const points = health + life;
  return result(points, atLeast(points, 4, 2));
}

function overallLevel(score: number): OverallLevel {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'fair';
  return 'attention';
}

export function computeHealthCheckResults(a: Answers): HealthCheckResults {
  const ratios: Record<RatioKey, RatioResult> = {
    emergencyFund: emergencyFund(a),
    savingRatio: savingRatio(a),
    debtServiceRatio: debtServiceRatio(a),
    solvencyRatio: solvencyRatio(a),
    assetNetWorthRatio: assetNetWorthRatio(a),
    debtAssetRatio: debtAssetRatio(a),
    insuranceCoverage: insuranceCoverage(a),
  };
  const overallScore = RATIO_KEYS.reduce((sum, key) => sum + ratios[key].score * WEIGHTS[key], 0);
  return { ratios, overallScore, overallLevel: overallLevel(overallScore) };
}

/** Weakest first; ties keep the order of RATIO_KEYS. */
export function ratiosByNeed({ ratios }: HealthCheckResults): RatioKey[] {
  return [...RATIO_KEYS].sort((a, b) => ratios[a].score - ratios[b].score);
}

export type StepKey = 'emergencyFund' | 'instalments' | 'debts' | 'insurance' | 'savings' | 'investments';

/** Up to three things to work on, most urgent first. */
export function firstSteps(a: Answers, { ratios }: HealthCheckResults): StepKey[] {
  const open = (key: RatioKey) => ratios[key].status !== 'green';
  // Without dependents, life insurance alone is not urgent.
  const onlyLifeMissing = a.dependents === 0 && a.healthInsurance !== 'none';

  const steps: StepKey[] = [];
  if (open('emergencyFund')) steps.push('emergencyFund');
  if (open('debtServiceRatio')) steps.push('instalments');
  if (open('insuranceCoverage') && !onlyLifeMissing) steps.push('insurance');
  if (open('savingRatio')) steps.push('savings');
  if (a.debts > 0 && (open('debtAssetRatio') || open('solvencyRatio'))) steps.push('debts');
  if (open('assetNetWorthRatio')) steps.push('investments');
  if (open('insuranceCoverage') && onlyLifeMissing) steps.push('insurance');
  return steps.slice(0, 3);
}
