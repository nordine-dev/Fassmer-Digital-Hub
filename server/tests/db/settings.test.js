import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuditLog, Setting } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';
import { createPng } from '../helpers/png.js';

const app = buildApp();
let admin;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  admin = await createUser('admin');
});
const call = (method, url, body) => request(app)[method](`/api/settings${url}`).set(admin.auth).send(body);
const guest = (url) => request(app).get(`/api/settings${url}`);
const company = { name: 'Testwerft', street: 'Am Kai 1', postalCode: '27804', city: 'Berne', country: 'Deutschland', phone: '', email: 'info@example.com', website: 'https://example.com' };
const register = (email) => request(app).post('/api/auth/register').send({ name: 'Gast', email, password: 'langes-passwort-1' });

describe('settings', () => {
  it('have defaults and store nothing until they are changed', async () => {
    const { settings } = (await call('get', '')).body;
    expect(settings).toMatchObject({ company: { name: '' }, report: { title: 'Prüfbericht', showSignature: true }, general: { applicationName: 'Bootsprüfung', language: 'de', pageSize: 10 }, security: { registrationOpen: true, sessionHours: null } });
    expect(await Setting.countDocuments()).toBe(0);
  });

  it('change one section, keep the others and record what changed', async () => {
    await call('put', '/general', { applicationName: 'Werft-App', supportContact: '', pageSize: 25, language: 'de' });
    const res = await call('put', '/company', { ...company, key: 'other', role: 'x' });
    expect(res.body.settings).toMatchObject({ company, general: { applicationName: 'Werft-App', pageSize: 25 } });
    expect(await Setting.countDocuments()).toBe(1);
    const entries = await AuditLog.find().sort({ createdAt: 1 });
    expect(entries[0].changes.map((c) => c.toObject())).toEqual([{ field: 'general.applicationName', from: 'Bootsprüfung', to: 'Werft-App' }, { field: 'general.pageSize', from: '10', to: '25' }]);
  });

  it('refuse invalid values in German', async () => {
    const field = async (section, body) => (await call('put', `/${section}`, body)).body.error.details.map((d) => d.field);
    expect(await field('company', { ...company, email: 'x', website: 'javascript:alert(1)' })).toEqual(['email', 'website']);
    expect(await field('general', { applicationName: '', supportContact: '', pageSize: 11, language: 'en' })).toEqual(['applicationName', 'pageSize', 'language']);
    expect(await field('security', { registrationOpen: 'yes', sessionHours: 25 })).toEqual(['registrationOpen', 'sessionHours']);
    expect(await Setting.countDocuments()).toBe(0);
  });

  it('show guests only what the sign-in page needs', async () => {
    await call('put', '/company', company);
    const { settings } = (await guest('/public')).body;
    expect(Object.keys(settings).sort()).toEqual(['applicationName', 'companyName', 'language', 'logoVersion', 'pageSize', 'registrationOpen', 'supportContact']);
    expect(JSON.stringify(settings)).not.toContain('info@example.com');
  });

  it('store, serve and remove a logo', async () => {
    const file = createPng();
    expect((await guest('/logo')).status).toBe(404);
    expect((await call('put', '/logo', { data: Buffer.from('<svg/>').toString('base64') })).status).toBe(400);
    const saved = await call('put', '/logo', { data: file.toString('base64') });
    expect(saved.status).toBe(200);
    expect(saved.body.settings).not.toHaveProperty('logo');
    const res = await guest('/logo');
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.body.equals(file)).toBe(true);
    await call('put', '/company', company); // saving another section keeps the logo
    expect((await guest('/logo')).status).toBe(200);
    await call('delete', '/logo');
    expect((await guest('/logo')).status).toBe(404);
  });

  it('close registration and set the session length', async () => {
    expect((await register('a@example.com')).status).toBe(201);
    await call('put', '/security', { registrationOpen: false, sessionHours: 2 });
    expect((await register('b@example.com')).status).toBe(403);
    const { token } = (await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'langes-passwort-1' })).body;
    const { iat, exp } = jwt.decode(token);
    expect(exp - iat).toBe(2 * 3600);
  });
});
