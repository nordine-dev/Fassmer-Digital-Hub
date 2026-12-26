import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuditLog, User } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, openTestDatabase } from '../helpers/testDatabase.js';

const mails = vi.hoisted(() => ({ sent: [], fail: false }));
vi.mock('../../src/services/mailService.js', () => ({
  requireMail: () => {},
  sendMail: async (_env, mail) => {
    if (mails.fail) throw new Error('mail server down');
    mails.sent.push(mail);
  },
}));

const account = { name: 'Test Person', email: 'person@example.com', password: 'correct-horse-battery' };
const NEW = 'a-completely-new-password';
let app;
let session;

const post = (path, body) => request(app).post(`/api/auth/${path}`).send(body);
const stored = () => User.findOne({ email: account.email }).select('+passwordReset');
const reset = (token, newPassword = NEW) => post('reset-password', { token, newPassword });
async function requestToken() {
  expect((await post('forgot-password', { email: account.email })).status).toBe(202);
  await vi.waitFor(() => expect(mails.sent).toHaveLength(1), 15_000);
  return /\/reset-password#(\S+)/.exec(mails.sent[0].text)[1];
}

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  Object.assign(mails, { sent: [], fail: false });
  app = buildApp();
  session = (await post('register', account)).body.token;
});

describe('forgotten password', () => {
  it('sets a new password once and ends every session', async () => {
    const token = await requestToken();
    expect((await stored()).passwordReset.tokenHash).not.toContain(token.split('.')[1]);
    expect((await reset(token)).status).toBe(204);
    expect((await post('login', { email: account.email, password: NEW })).status).toBe(200);
    expect((await post('login', account)).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', `Bearer ${session}`)).status).toBe(401);
    expect((await reset(token)).status).toBe(400);
    expect(await AuditLog.countDocuments({ action: 'user.passwordRecovered' })).toBe(1);
  });

  it('answers the same for unknown addresses', async () => {
    const known = await post('forgot-password', { email: account.email });
    const unknown = await post('forgot-password', { email: 'nobody@example.com' });
    expect([unknown.status, unknown.body]).toEqual([known.status, known.body]);
    await vi.waitFor(() => expect(mails.sent).toHaveLength(1), 15_000);
    expect(mails.sent[0].to).toBe(account.email);
  });

  it('refuses wrong, expired and outdated links', async () => {
    const token = await requestToken();
    expect((await reset(`${token.slice(0, 25)}${'x'.repeat(43)}`)).status).toBe(400);
    expect((await reset('nonsense')).status).toBe(400);
    expect((await reset(token, 'short')).status).toBe(400);
    const { _id, passwordReset } = await stored();
    await User.updateOne({ _id }, { 'passwordReset.expiresAt': new Date(Date.now() - 1000) });
    expect((await reset(token)).status).toBe(400);
    // Valid again, but the sessions (or email, or password) have changed since.
    await User.updateOne({ _id }, { 'passwordReset.expiresAt': passwordReset.expiresAt, $inc: { tokenVersion: 1 } });
    expect((await reset(token)).status).toBe(400);
    await User.updateOne({ _id }, { $inc: { tokenVersion: -1 }, active: false });
    expect((await reset(token)).status).toBe(400);
    await User.updateOne({ _id }, { active: true });
    expect((await reset(token)).status).toBe(204);
  });

  it('sends one email per cooldown, but allows a retry after a failure', async () => {
    const { sendResetLink } = await import('../../src/services/passwordResetService.js');
    const env = { CLIENT_ORIGIN: 'https://client.example' };
    mails.fail = true;
    await expect(sendResetLink(account.email, env)).rejects.toThrow('mail server down');
    mails.fail = false;
    await sendResetLink(account.email, env);
    await sendResetLink(account.email, env);
    expect(mails.sent).toHaveLength(1);
    expect(mails.sent[0].text).toContain('https://client.example/reset-password#');
  });
});
