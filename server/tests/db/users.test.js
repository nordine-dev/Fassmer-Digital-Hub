import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuditLog, Boat, Inspection, MaintenanceIssue, User } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

let app;
let admin;
let inspector;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  app = buildApp();
  await clearTestDatabase();
  [admin, inspector] = await Promise.all([createUser('admin'), createUser('inspector')]);
});
const call = (method, url, body, who = admin) => request(app)[method](`/api${url}`).set(who.auth).send(body);
const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });
const bearer = (token) => ({ auth: { Authorization: `Bearer ${token}` } });
const person = { name: 'Neue Person', email: 'Neu@example.com', role: 'technician', phone: '0123', jobTitle: 'Elektrik' };
const actions = async () => (await AuditLog.find().sort({ createdAt: 1 })).map((e) => e.action);

describe('user management', () => {
  it('creates an account with a temporary password that must be changed', async () => {
    const res = await call('post', '/users', { ...person, active: false, mustChangePassword: false });
    expect(res.status).toBe(201);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.user).toMatchObject({ email: 'neu@example.com', role: 'technician', active: true, mustChangePassword: true });
    const { temporaryPassword } = res.body;
    expect((await User.findOne({ email: 'neu@example.com' }).select('+passwordHash')).passwordHash).toMatch(/^\$2b\$12\$/);

    const session = bearer((await login('neu@example.com', temporaryPassword)).body.token);
    expect((await call('get', '/issues', undefined, session)).status).toBe(403);
    expect((await call('put', '/auth/me', { name: 'Anders' }, session)).status).toBe(403);
    expect((await call('get', '/auth/me', undefined, session)).status).toBe(200);
    expect((await call('put', '/auth/password', { currentPassword: temporaryPassword, newPassword: temporaryPassword }, session)).status).toBe(400);
    const changed = await call('put', '/auth/password', { currentPassword: temporaryPassword, newPassword: 'mein-neues-passwort' }, session);
    expect(changed.body.user.mustChangePassword).toBe(false);
    expect((await call('get', '/issues', undefined, bearer(changed.body.token))).status).toBe(200);
    expect((await call('get', '/auth/me', undefined, session)).status).toBe(401); // the old session ended

    const log = JSON.stringify(await AuditLog.find());
    expect(await actions()).toEqual(['user.created', 'user.passwordChanged']);
    expect(log).not.toContain(temporaryPassword);
    expect(log).not.toMatch(/\$2b\$/);
  });

  it('refuses invalid input and duplicate addresses', async () => {
    const bad = await call('post', '/users', { name: 'A', email: 'x', role: 'root' });
    expect(bad.body.error.details.map((d) => d.field).sort()).toEqual(['email', 'name', 'role']);
    const duplicate = await call('post', '/users', { ...person, email: 'inspector@example.com' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.details[0].field).toBe('email');
    expect((await call('put', `/users/${inspector.user.id}`, { ...person, email: 'admin@example.com' })).status).toBe(409);
    expect(await actions()).toEqual([]);
  });

  it('searches and filters, including accounts from before the update', async () => {
    await User.collection.updateOne({ _id: inspector.user._id }, { $unset: { active: '', tokenVersion: '', mustChangePassword: '' } });
    await call('post', '/users', person);
    await call('put', `/users/${(await User.findOne({ role: 'technician' })).id}/status`, { active: false });
    const names = async (query) => (await call('get', `/users${query}`)).body.users.map((u) => u.name);
    expect(await names('')).toEqual(['Neue Person', 'Test admin', 'Test inspector']);
    expect(await names('?search=elektr')).toEqual(['Neue Person']);
    expect(await names('?search=.*')).toEqual([]);
    expect(await names('?role=inspector')).toEqual(['Test inspector']);
    expect(await names('?active=true')).toEqual(['Test admin', 'Test inspector']);
    expect(await names('?active=false')).toEqual(['Neue Person']);
    // The old account and its old session keep working.
    expect((await call('get', '/boats', undefined, inspector)).status).toBe(200);
    expect(JSON.stringify((await call('get', '/users')).body)).not.toMatch(/passwordHash|tokenVersion|adminActionAt/);
  });

  it('edits details without touching role or status', async () => {
    const res = await call('put', `/users/${inspector.user.id}`, { ...person, active: false });
    expect(res.body.user).toMatchObject({ name: 'Neue Person', role: 'inspector', active: true });
    const { body } = await call('get', `/audit?target=${inspector.user.id}`);
    expect(body.entries[0]).toMatchObject({ action: 'user.updated', actorName: 'Test admin' });
    expect(body.entries[0].changes).toContainEqual({ field: 'name', from: 'Test inspector', to: 'Neue Person' });
  });

  it('applies role changes to running sessions', async () => {
    expect((await call('put', `/users/${inspector.user.id}/role`, { role: 'technician' })).status).toBe(200);
    expect((await call('get', '/boats', undefined, inspector)).status).toBe(403);
    expect((await AuditLog.findOne()).changes[0]).toMatchObject({ field: 'role', from: 'inspector', to: 'technician' });
  });

  it('ends sessions on deactivation, for good', async () => {
    const { temporaryPassword } = (await call('post', `/users/${inspector.user.id}/reset-password`)).body;
    expect((await call('get', '/auth/me', undefined, inspector)).status).toBe(401);
    const session = bearer((await login('inspector@example.com', temporaryPassword)).body.token);
    await call('put', `/users/${inspector.user.id}/status`, { active: false });
    expect((await call('get', '/auth/me', undefined, session)).status).toBe(401);
    expect((await login('inspector@example.com', temporaryPassword)).status).toBe(403);
    expect((await login('inspector@example.com', 'wrong')).status).toBe(401);
    await call('put', `/users/${inspector.user.id}/status`, { active: true });
    expect((await call('get', '/auth/me', undefined, session)).status).toBe(401);
    expect((await login('inspector@example.com', temporaryPassword)).status).toBe(200);
    expect(await actions()).toEqual(['user.passwordReset', 'user.deactivated', 'user.activated']);
  });
});

describe('deleting accounts', () => {
  const remove = (who, as = admin) => call('delete', `/users/${who.user.id}`, undefined, as);

  it('removes an account without records, ends its session and keeps the history', async () => {
    expect((await remove(inspector)).status).toBe(204);
    expect((await call('get', `/users/${inspector.user.id}`)).status).toBe(404);
    expect((await call('get', '/auth/me', undefined, inspector)).status).toBe(401);
    expect((await remove(inspector)).status).toBe(404);
    expect(await actions()).toEqual(['user.deleted']);
    expect(await AuditLog.findOne()).toMatchObject({ actorName: 'Test admin', targetName: 'Test inspector' });
  });

  it('keeps every account that a record names', async () => {
    const id = inspector.user._id;
    const author = admin.user._id;
    const boat = { name: 'Testboot', identificationNumber: 'TEST-001', type: 'Tender', manufacturer: 'Test', yearOfManufacture: 2020 };
    const issue = { boat: author, category: 'Other', description: 'Testmangel', reportedBy: author };
    const event = { type: 'Note', notes: 'Testnotiz', at: new Date(), by: id, byName: 'Test inspector' };
    const records = [
      [Boat, { ...boat, createdBy: id }],
      [Boat, { ...boat, createdBy: author, assignedInspectors: [id] }],
      [Inspection, { boat: author, boatSnapshot: boat, inspector: id, inspectorName: 'Test inspector', checklist: [{ category: 'Battery system', label: 'Charge indicator' }] }],
      [MaintenanceIssue, { ...issue, reportedBy: id }],
      [MaintenanceIssue, { ...issue, assignedTo: id }],
      [MaintenanceIssue, { ...issue, history: [event] }],
    ];
    for (const [model, values] of records) {
      const record = await model.create(values);
      expect((await remove(inspector)).status).toBe(409);
      await record.deleteOne();
    }
    expect(await User.countDocuments()).toBe(2);
    expect(await actions()).toEqual([]);
  });

  it('is for admins only, and never for the own account', async () => {
    expect((await remove(admin, inspector)).status).toBe(403);
    expect((await remove(admin)).status).toBe(409);
    expect(await User.countDocuments()).toBe(2);
  });
});

describe('privilege protection', () => {
  it('ignores or refuses every attempt to raise the own role', async () => {
    const own = `/users/${inspector.user.id}`;
    for (const [method, url, body] of [['put', `${own}/role`, { role: 'admin' }], ['put', own, { ...person, role: 'admin' }], ['post', '/users', { ...person, role: 'admin' }]]) {
      expect((await call(method, url, body, inspector)).status).toBe(403);
    }
    const res = await call('put', '/auth/me', { name: 'Neuer Name', role: 'admin', email: 'x@example.com', active: false }, inspector);
    expect(res.body.user).toMatchObject({ name: 'Neuer Name', role: 'inspector', email: 'inspector@example.com', active: true });
    await request(app).post('/api/auth/register').send({ name: 'Gast', email: 'gast@example.com', password: 'langes-passwort-1', role: 'admin' });
    expect(await User.countDocuments({ role: 'admin' })).toBe(1);
  });

  it('stops admins from locking themselves out', async () => {
    const own = `/users/${admin.user.id}`;
    expect((await call('put', `${own}/role`, { role: 'inspector' })).status).toBe(409);
    expect((await call('put', `${own}/status`, { active: false })).status).toBe(409);
    expect((await call('post', `${own}/reset-password`)).status).toBe(409);
  });

  it('keeps one admin when two demote each other at the same moment', async () => {
    const second = await createUser('admin', 'second');
    const results = await Promise.all([
      call('put', `/users/${second.user.id}/role`, { role: 'inspector' }),
      call('put', `/users/${admin.user.id}/role`, { role: 'inspector' }, second),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 403]);
    expect(await User.countDocuments({ role: 'admin' })).toBe(1);
    expect(await AuditLog.countDocuments()).toBe(1);
  });
});

describe('own account', () => {
  it('requires the current password and ends other sessions on request', async () => {
    const password = 'langes-passwort-1';
    const { token } = (await request(app).post('/api/auth/register').send({ name: 'Gast', email: 'gast@example.com', password })).body;
    const wrong = await call('put', '/auth/password', { currentPassword: 'falsch', newPassword: 'langes-passwort-2' }, bearer(token));
    expect(wrong.body.error.details[0].field).toBe('currentPassword');
    const fresh = (await call('post', '/auth/end-sessions', undefined, bearer(token))).body.token;
    expect((await call('get', '/auth/me', undefined, bearer(token))).status).toBe(401);
    expect((await call('get', '/auth/me', undefined, bearer(fresh))).status).toBe(200);
  });

  it('limits guessing of the current password', async () => {
    const tries = await Promise.all(Array.from({ length: 11 }, () => call('put', '/auth/password', { currentPassword: '', newPassword: 'x' }, inspector)));
    expect(tries.filter((r) => r.status === 429)).toHaveLength(1);
  });
});
