import { z } from 'zod';
import { HEALTH_INSURANCES, JOB_STATUSES, MARITAL_STATUSES } from './types';

const rupiah = z.number().int().min(0).max(1e13);

export const answersSchema = z.object({
  maritalStatus: z.enum(MARITAL_STATUSES),
  dependents: z.number().int().min(0).max(4),
  jobStatus: z.enum(JOB_STATUSES),
  income: rupiah.positive(),
  livingCosts: rupiah.positive(),
  debtPayment: rupiah,
  monthlySavings: rupiah,
  cash: rupiah,
  investments: rupiah,
  otherAssets: rupiah,
  debts: rupiah,
  healthInsurance: z.enum(HEALTH_INSURANCES),
  hasLifeInsurance: z.boolean(),
  lifeCoverage: rupiah,
});

export const contactSchema = z.object({
  // A leading =, +, - or @ would run as a formula if the Sheet is ever exported.
  name: z.string().trim().max(100).transform((v) => v.replace(/^[=+\-@\s]+/, '')).pipe(z.string().min(2)),
  email: z.string().trim().toLowerCase().max(200).email().regex(/^[a-z0-9]/),
  phone: z.string().trim().regex(/^(\+?\d[\d\s-]{7,18})?$/),
});

export const leadSchema = z.object({
  contact: contactSchema,
  consent: z.literal(true),
  lang: z.enum(['id', 'en']),
  answers: answersSchema,
  /** Hidden field. People leave it empty, simple bots fill it in. */
  website: z.string().max(200).optional(),
});

export type Contact = z.infer<typeof contactSchema>;
export type Lead = z.infer<typeof leadSchema>;

/** What the visitor gets back once the lead is saved. */
export interface LeadResponse {
  emailed: boolean;
  /** The report as base64, or null if it could not be made. */
  pdf: string | null;
}
