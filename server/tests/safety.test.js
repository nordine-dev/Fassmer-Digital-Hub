import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { assertTestDatabase, buildApp } from './helpers/testDatabase.js';

describe('test database guard', () => {
  it('allows only the test database', () => {
    expect(() => assertTestDatabase('boat_inspection_test')).not.toThrow();
    for (const name of ['boat_inspection', 'test', '', undefined]) {
      expect(() => assertTestDatabase(name)).toThrow(/Refusing/);
    }
  });
});

describe('without a database', () => {
  it.each(['/api/boats', '/api/auth/me'])('%s answers 503', async (url) => {
    expect((await request(buildApp()).get(url)).status).toBe(503);
  });
});
