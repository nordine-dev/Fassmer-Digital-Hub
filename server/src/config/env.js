import { z } from 'zod';

/** True when the connection string points at a MongoDB Atlas cluster. */
export function isAtlasUri(uri) {
  const match = /^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)/.exec(uri);
  if (!match) return false;
  return match[1].split(',').every((host) => /\.mongodb\.net(:\d+)?$/i.test(host));
}

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  // May be blank: the API then starts and reports the database as not configured.
  MONGODB_URI: z
    .string()
    .trim()
    .default('')
    .refine((uri) => uri === '' || isAtlasUri(uri), 'muss eine MongoDB-Atlas-Adresse sein (*.mongodb.net)'),
  JWT_SECRET: z.string().min(32, 'muss mindestens 32 Zeichen lang sein'),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, 'muss die Form 8h oder 30m haben').default('8h'),
  // Used only by "npm run seed", which checks their strength.
  SEED_ADMIN_PASSWORD: z.string().default(''),
  SEED_INSPECTOR_PASSWORD: z.string().default(''),
  // Mail server for password reset links. Without it, that feature answers 503.
  SMTP_HOST: z.string().trim().default(''),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(465),
  SMTP_USER: z.string().trim().default(''),
  SMTP_PASSWORD: z.string().default(''),
  MAIL_FROM: z.string().trim().default(''),
  // Set by Vercel itself.
  VERCEL: z.string().default(''),
  AI_PROVIDER: z.enum(['demo', 'gemini']).default('demo'),
  // May be blank: the assistant then stays in demo mode.
  GEMINI_API_KEY: z.string().trim().default(''),
  // Google retires models regularly, so the name can be changed without new code.
  GEMINI_MODEL: z.string().trim().default('').transform((name) => name || 'gemini-3.5-flash-lite'),
});

/** Validates environment variables. Error messages name variables, never their values. */
export function loadEnv(source = process.env) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Ungültige Konfiguration in server/.env:\n${details.join('\n')}`);
  }
  return result.data;
}
