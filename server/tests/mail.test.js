import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env.js';
import { requireMail } from '../src/services/mailService.js';

const env = (values) => loadEnv({ JWT_SECRET: 'x'.repeat(32), ...values });
const smtp = { SMTP_HOST: 'smtp.example.com', SMTP_USER: 'u', SMTP_PASSWORD: 'p' };

describe('mail setup', () => {
  it('is required in production and on Vercel', () => {
    expect(() => requireMail(env({ NODE_ENV: 'production' }))).toThrow(/nicht eingerichtet/);
    expect(() => requireMail(env({ NODE_ENV: 'development', VERCEL: '1' }))).toThrow(/nicht eingerichtet/);
    expect(() => requireMail(env({ NODE_ENV: 'production', ...smtp }))).not.toThrow();
  });

  it('may be missing during local development', () => {
    expect(() => requireMail(env({ NODE_ENV: 'development' }))).not.toThrow();
  });
});
