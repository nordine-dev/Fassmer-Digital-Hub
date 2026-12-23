import { describe, expect, it } from 'vitest';
import { isAtlasUri, loadEnv } from '../src/config/env.js';

const base = { JWT_SECRET: 'x'.repeat(32) };

describe('environment validation', () => {
  it('applies defaults and allows a blank database URI', () => {
    expect(loadEnv({ ...base, MONGODB_URI: '' })).toMatchObject({ PORT: 5000, MONGODB_URI: '', AI_PROVIDER: 'demo' });
  });

  it('accepts Atlas addresses in both formats', () => {
    expect(isAtlasUri('mongodb+srv://u:p@c.abc.mongodb.net/boat_inspection')).toBe(true);
    expect(isAtlasUri('mongodb://u:p@a.abc.mongodb.net:27017,b.abc.mongodb.net:27017/db?tls=true')).toBe(true);
  });

  it.each([
    'mongodb://localhost:27017/db',
    'mongodb://127.0.0.1/db',
    'mongodb://localhost/x.mongodb.net',
    'mongodb+srv://u:p@mongodb.net.evil.com/db',
    'nonsense',
  ])('rejects non-Atlas address %s', (uri) => {
    expect(() => loadEnv({ ...base, MONGODB_URI: uri })).toThrow(/Atlas/);
  });

  it('rejects a short secret without revealing it', () => {
    expect(() => loadEnv({ JWT_SECRET: 'hunter2' })).toThrow(/JWT_SECRET/);
    expect(() => loadEnv({ JWT_SECRET: 'hunter2' })).not.toThrow(/hunter2/);
  });
});
