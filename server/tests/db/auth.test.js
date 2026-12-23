import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { User } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, openTestDatabase, testEnv } from '../helpers/testDatabase.js';

const account = { name: 'Test Person', email: 'person@example.com', password: 'correct-horse-battery' };
let app;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  app = buildApp();
});
const register = (body = account) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);
const me = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

describe('registration', () => {
  it('stores a bcrypt hash and never returns it', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|correct-horse/);
    const saved = await User.findOne({ email: account.email }).select('+passwordHash');
    expect(saved.passwordHash).toMatch(/^\$2b\$12\$/);
  });

  it('ignores a requested admin role', async () => {
    const res = await register({ ...account, role: 'admin' });
    expect(res.body.user.role).toBe('inspector');
    expect((await User.findOne({ email: account.email })).role).toBe('inspector');
  });

  it('rejects a duplicate email regardless of case', async () => {
    await register();
    const res = await register({ ...account, email: 'PERSON@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.error.details[0].field).toBe('email');
  });

  it('rejects invalid input with field messages', async () => {
    const res = await register({ name: '', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(['email', 'name', 'password']);
    expect((await register({ ...account, password: 'ü'.repeat(40) })).status).toBe(400);
  });
});

describe('login', () => {
  it('returns a working token', async () => {
    await register();
    const res = await login({ email: account.email, password: account.password });
    expect(res.status).toBe(200);
    expect((await me(res.body.token)).body.user.email).toBe(account.email);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await register();
    const wrong = await login({ email: account.email, password: 'wrong-password' });
    const unknown = await login({ email: 'nobody@example.com', password: 'wrong-password' });
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('rejects query objects in place of text', async () => {
    expect((await login({ email: { $ne: null }, password: { $ne: null } })).status).toBe(400);
  });

  it('blocks repeated failures', async () => {
    const attempts = await Promise.all(Array.from({ length: 11 }, () => login({ email: 'nobody@example.com', password: 'x' })));
    expect(attempts.filter((r) => r.status === 429)).toHaveLength(1);
  });
});

describe('tokens', () => {
  it('rejects missing, forged, unsigned and expired tokens', async () => {
    const { body } = await register();
    const sign = (secret, options) => jwt.sign({}, secret, { subject: body.user._id, ...options });
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await me(sign('some-other-secret'))).status).toBe(401);
    expect((await me(sign('', { algorithm: 'none' }))).status).toBe(401);
    expect((await me(sign(testEnv.JWT_SECRET, { expiresIn: -1 }))).status).toBe(401);
  });

  it('stops working when the user is removed', async () => {
    const { body } = await register();
    await User.deleteOne({ _id: body.user._id });
    expect((await me(body.token)).status).toBe(401);
  });
});
