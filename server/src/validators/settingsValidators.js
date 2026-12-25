import { z } from 'zod';
import { LANGUAGES, PAGE_SIZES } from '../models/constants.js';

const text = (max) => z.string().trim().max(max, `Verwenden Sie höchstens ${max} Zeichen`).default('');
const required = (max, message) => z.string(message).trim().min(1, message).max(max, `Verwenden Sie höchstens ${max} Zeichen`);
const flag = z.boolean('Wählen Sie Ja oder Nein');

export const SECTION_SCHEMAS = {
  company: z.object({
    name: text(120), street: text(120), postalCode: text(12), city: text(80), country: text(60), phone: text(40),
    email: z.union([z.literal(''), z.string().trim().max(254).pipe(z.email())], 'Geben Sie eine gültige E-Mail-Adresse ein').default(''),
    // Only web addresses: the value is shown as a link.
    website: z.union([z.literal(''), z.string().trim().max(200).regex(/^https?:\/\/[^\s]+\.[^\s]+$/i)], 'Geben Sie eine Adresse ein, die mit https:// beginnt').default(''),
  }),
  report: z.object({ title: required(80, 'Geben Sie einen Titel ein'), footer: text(300), showLogo: flag, showNotes: flag, showSignature: flag }),
  general: z.object({
    applicationName: required(40, 'Geben Sie einen Namen ein'),
    supportContact: text(200),
    pageSize: z.literal(PAGE_SIZES, 'Wählen Sie eine Anzahl'),
    language: z.enum(LANGUAGES, 'Diese Sprache ist nicht verfügbar'),
  }),
  security: z.object({
    registrationOpen: flag,
    sessionHours: z.number('Geben Sie eine Zahl ein').int('Geben Sie ganze Stunden ein').min(1, 'Mindestens 1 Stunde').max(24, 'Höchstens 24 Stunden').nullable(),
  }),
};

export const logoSchema = z.object({ data: z.base64('Die Datei konnte nicht gelesen werden').min(1, 'Wählen Sie eine Datei').max(410_000, 'Das Logo darf höchstens 300 KB groß sein') });
