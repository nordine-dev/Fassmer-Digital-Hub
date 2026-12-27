import { z } from 'zod';
import { BOAT_STATUSES, BOAT_TYPES } from '../models/constants.js';

export const boatSchema = z.object({
  name: z.string('Geben Sie einen Namen ein').trim().min(1, 'Geben Sie einen Namen ein').max(100, 'Verwenden Sie höchstens 100 Zeichen'),
  identificationNumber: z
    .string('Geben Sie eine Kennnummer ein')
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9][A-Z0-9-]{2,29}$/, 'Verwenden Sie 3 bis 30 Buchstaben, Ziffern oder Bindestriche'),
  type: z.enum(BOAT_TYPES, 'Wählen Sie einen Bootstyp'),
  manufacturer: z.string('Geben Sie einen Hersteller ein').trim().min(1, 'Geben Sie einen Hersteller ein').max(100, 'Verwenden Sie höchstens 100 Zeichen'),
  yearOfManufacture: z
    .number('Geben Sie ein Baujahr ein')
    .int('Geben Sie eine ganze Jahreszahl ein')
    .min(1950, 'Das Baujahr muss 1950 oder später sein')
    .refine((year) => year <= new Date().getFullYear() + 1, 'Das Baujahr liegt zu weit in der Zukunft'),
  status: z.enum(BOAT_STATUSES, 'Wählen Sie einen Status'),
  // Base64. null removes the photo, a missing value keeps it.
  photo: z.base64('Die Datei konnte nicht gelesen werden').min(1, 'Wählen Sie eine Datei').max(410_000, 'Das Foto darf höchstens 300 KB groß sein').nullable().optional(),
});

export const boatIdSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Ungültige Boots-ID') });

export const boatAssignmentSchema = z.object({ inspectorIds: z.array(z.string().regex(/^[a-f\d]{24}$/i, 'Ungültige Benutzer-ID')).max(50) });

export const boatListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(BOAT_STATUSES).optional(),
  type: z.enum(BOAT_TYPES).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
