import { z } from 'zod';
import { ISSUE_CATEGORIES, ISSUE_SEVERITIES, ISSUE_STATUSES } from '../models/constants.js';

const objectId = (message) => z.string(message).regex(/^[a-f\d]{24}$/i, message);

export const issueIdSchema = z.object({ id: objectId('Ungültige Mangel-ID') });

export const issueNotesSchema = z.object({
  notes: z.string('Geben Sie einen Vermerk ein').trim().min(5, 'Geben Sie mindestens 5 Zeichen ein').max(2000, 'Verwenden Sie höchstens 2000 Zeichen'),
});

export const issueAssignmentSchema = z.object({ technicianId: objectId('Wählen Sie einen Techniker').nullable() });

export const issueListSchema = z.object({
  status: z.enum(ISSUE_STATUSES).optional(),
  severity: z.enum(ISSUE_SEVERITIES).optional(),
  category: z.enum(ISSUE_CATEGORIES).optional(),
  boat: objectId('Ungültige Boots-ID').optional(),
  assigned: z.enum(['none']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const analyzeSchema = z.object({
  description: z.string('Beschreiben Sie den Mangel').trim().min(5, 'Beschreiben Sie den Mangel (mindestens 5 Zeichen)').max(2000, 'Verwenden Sie höchstens 2000 Zeichen'),
});

export const summaryQuerySchema = z.object({ boat: objectId('Ungültige Boots-ID').optional() });
