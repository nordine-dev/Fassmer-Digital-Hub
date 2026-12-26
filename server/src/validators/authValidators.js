import { z } from 'zod';

export const email = z.string('Geben Sie Ihre E-Mail-Adresse ein').trim().toLowerCase().max(254).pipe(z.email('Geben Sie eine gültige E-Mail-Adresse ein'));

// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
export const newPassword = z
  .string('Geben Sie ein Passwort ein')
  .min(12, 'Verwenden Sie mindestens 12 Zeichen')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Verwenden Sie höchstens 72 Zeichen (Umlaute und Sonderzeichen können doppelt zählen)');

const optional = (max) => z.string().trim().max(max, `Verwenden Sie höchstens ${max} Zeichen`).default('');
const name = z.string('Geben Sie einen Namen ein').trim().min(2, 'Geben Sie einen Namen ein').max(80, 'Verwenden Sie höchstens 80 Zeichen');

/** Role, status and email are missing on purpose: users cannot change them for themselves. */
export const profileSchema = z.object({ name, phone: optional(40), jobTitle: optional(80) });

export const passwordSchema = z.object({
  currentPassword: z.string('Geben Sie Ihr aktuelles Passwort ein').min(1, 'Geben Sie Ihr aktuelles Passwort ein').max(200, 'Das Passwort ist zu lang'),
  newPassword,
});

export const registerSchema = z.object({
  name,
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

const INVALID_LINK = 'Der Link ist ungültig oder unvollständig';
export const resetPasswordSchema = z.object({
  token: z.string(INVALID_LINK).regex(/^[a-f0-9]{24}\.[\w-]{43}$/, INVALID_LINK),
  newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string('Geben Sie Ihr Passwort ein').min(1, 'Geben Sie Ihr Passwort ein').max(200, 'Das Passwort ist zu lang'),
});
