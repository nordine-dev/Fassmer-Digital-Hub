import { z } from 'zod';

const email = z.string('Geben Sie Ihre E-Mail-Adresse ein').trim().toLowerCase().max(254).pipe(z.email('Geben Sie eine gültige E-Mail-Adresse ein'));

// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const newPassword = z
  .string('Geben Sie ein Passwort ein')
  .min(12, 'Verwenden Sie mindestens 12 Zeichen')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Verwenden Sie höchstens 72 Zeichen (Umlaute und Sonderzeichen können doppelt zählen)');

export const registerSchema = z.object({
  name: z.string('Geben Sie Ihren Namen ein').trim().min(2, 'Geben Sie Ihren Namen ein').max(80, 'Verwenden Sie höchstens 80 Zeichen'),
  email,
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string('Geben Sie Ihr Passwort ein').min(1, 'Geben Sie Ihr Passwort ein').max(200, 'Das Passwort ist zu lang'),
});
