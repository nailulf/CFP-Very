import { z } from 'zod';

const text = (max: number) => z.string().max(max);
const isoDate = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/);

export const TAX_MODES = ['neto', 'bruto', 'tanpa'] as const;
export type TaxMode = (typeof TAX_MODES)[number];

export const QUOTATION_STATUSES = ['Draft', 'Final'] as const;
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];

/**
 * Everything the admin can edit. Fields may be empty so an unfinished draft can
 * be saved; `checkQuotation` decides whether it is complete enough to export.
 */
export const quotationSchema = z.object({
  number: text(60),
  date: isoDate,
  validityDays: z.number().int().min(0).max(999),
  confirmBy: isoDate,

  company: text(200),
  picTeam: text(200),
  picName: text(200),

  programTitle: text(200),
  programName: text(200),
  eventDate: isoDate,
  startTime: z.string().regex(/^(\d{2}:\d{2})?$/),
  format: text(300),
  participants: text(100),
  maxParticipants: z.number().int().min(0).max(100000),
  facilitator: text(200),
  material: text(4000),
  opening: text(4000),

  rundown: z
    .array(z.object({ agenda: text(300), minutes: z.number().int().min(0).max(1440) }))
    .max(40),
  rundownNote: text(500),

  packages: z
    .array(
      z.object({
        name: text(300),
        scope: text(3000),
        volume: text(200),
        price: z.number().int().min(0).max(1e12),
      }),
    )
    .max(20),

  taxMode: z.enum(TAX_MODES),
  taxArticle: text(10),
  taxPercent: z.number().min(0).max(50),
  paymentDueDays: z.number().int().min(0).max(999),
  paymentTerms: text(4000),

  payment: z.object({ bank: text(100), number: text(60), holder: text(150) }),

  offerTerms: text(5000),
  profile: z.array(z.object({ label: text(100), value: text(1000) })).max(20),
  profileNote: text(500),
  closing: text(2000),
});

export type QuotationData = z.infer<typeof quotationSchema>;
