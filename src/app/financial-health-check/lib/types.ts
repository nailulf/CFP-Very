export const MARITAL_STATUSES = ['single', 'married', 'divorced'] as const;
export const JOB_STATUSES = ['employee', 'civilServant', 'business', 'freelancer', 'notWorking'] as const;
export const HEALTH_INSURANCES = ['bpjs', 'bpjsPrivate', 'private', 'none'] as const;

export type MaritalStatus = (typeof MARITAL_STATUSES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];
export type HealthInsurance = (typeof HEALTH_INSURANCES)[number];

/** Everything the visitor fills in. Amounts are whole rupiah. */
export interface Answers {
  maritalStatus: MaritalStatus;
  /** 4 means "4 or more". */
  dependents: number;
  jobStatus: JobStatus;
  /** Per month. */
  income: number;
  /** Per month, without debt instalments. */
  livingCosts: number;
  debtPayment: number;
  monthlySavings: number;
  cash: number;
  investments: number;
  /** Property, vehicles and anything else that could be sold. */
  otherAssets: number;
  debts: number;
  healthInsurance: HealthInsurance;
  hasLifeInsurance: boolean;
  lifeCoverage: number;
}

export type RatioStatus = 'green' | 'yellow' | 'red';

export const RATIO_KEYS = [
  'emergencyFund',
  'assetNetWorthRatio',
  'insuranceCoverage',
  'savingRatio',
  'debtAssetRatio',
  'debtServiceRatio',
  'solvencyRatio',
] as const;
export type RatioKey = (typeof RATIO_KEYS)[number];

export interface RatioResult {
  /** Months, a percentage or insurance points. Null when there is nothing to divide by. */
  value: number | null;
  status: RatioStatus;
  score: number;
}

export type OverallLevel = 'excellent' | 'good' | 'fair' | 'attention';

export interface HealthCheckResults {
  ratios: Record<RatioKey, RatioResult>;
  overallScore: number;
  overallLevel: OverallLevel;
}
