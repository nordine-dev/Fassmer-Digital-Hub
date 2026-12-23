import { z } from 'zod';
import { CHECK_RESULTS, INSPECTION_OUTCOMES, INSPECTION_STATUSES, ISSUE_SEVERITIES } from '../models/constants.js';

const DAY = 24 * 60 * 60 * 1000;
const objectId = (message) => z.string(message).regex(/^[a-f\d]{24}$/i, message);
const text = (max) => z.string().trim().max(max, `Verwenden Sie höchstens ${max} Zeichen`).default('');

export const inspectionIdSchema = z.object({ id: objectId('Ungültige Prüfungs-ID') });

export const newInspectionSchema = z.object({
  boatId: objectId('Wählen Sie ein Boot'),
  // One day of tolerance, because "today" depends on the inspector's time zone.
  inspectionDate: z.iso
    .date('Geben Sie ein gültiges Datum ein')
    .refine((date) => date >= '2000-01-01', 'Das Datum muss im Jahr 2000 oder später liegen')
    .refine((date) => Date.parse(date) <= Date.now() + DAY, 'Das Datum darf nicht in der Zukunft liegen')
    .transform((date) => new Date(date)),
});

export const progressSchema = z.object({
  generalNotes: text(5000),
  items: z
    .array(
      z.object({
        id: objectId('Ungültiger Prüfpunkt'),
        result: z.enum(CHECK_RESULTS, 'Wählen Sie ein Ergebnis'),
        severity: z.enum(ISSUE_SEVERITIES, 'Wählen Sie einen Schweregrad').nullable().default(null),
        problemDescription: text(2000),
        notes: text(2000),
      }),
    )
    .min(1)
    .max(100),
});

export const inspectionListSchema = z.object({
  boat: objectId('Ungültige Boots-ID').optional(),
  status: z.enum(INSPECTION_STATUSES).optional(),
  outcome: z.enum(INSPECTION_OUTCOMES).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
