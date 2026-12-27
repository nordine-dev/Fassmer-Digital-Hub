import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Boat, MaintenanceIssue } from '../../src/models/index.js';
import { createPng } from '../helpers/png.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const boat = {
  name: 'Testboot',
  identificationNumber: 'test-001',
  type: 'Rescue boat',
  manufacturer: 'Example Marine Works',
  yearOfManufacture: 2020,
  status: 'In service',
};
const app = buildApp();
let admin;
let inspector;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  [admin, inspector] = await Promise.all([createUser('admin'), createUser('inspector')]);
});
const call = (method, url, who = inspector) => request(app)[method](`/api/boats${url}`).set(who.auth);
const add = async (overrides) => (await call('post', '').send({ ...boat, ...overrides })).body.boat;

describe('boats API', () => {
  it('requires sign-in for every operation', async () => {
    const id = '0'.repeat(24);
    const responses = await Promise.all([
      request(app).get('/api/boats'),
      request(app).post('/api/boats').send(boat),
      request(app).get(`/api/boats/${id}`),
      request(app).put(`/api/boats/${id}`).send(boat),
      request(app).delete(`/api/boats/${id}`),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401]);
  });

  it('answers unusual addresses and search texts without a server error', async () => {
    const responses = await Promise.all([call('get', '/%E0%A4%A'), call('get', '?search=a%00b'), call('get', '?search=.*(%5B')]);
    expect(responses.map((r) => r.status)).toEqual([400, 200, 200]);
    expect(responses[1].body.total).toBe(0);
  });

  it('creates, reads and updates a boat', async () => {
    const created = await add({ createdBy: admin.user.id });
    expect(created.identificationNumber).toBe('TEST-001');
    expect(created.createdBy).toBe(inspector.user.id); // the client cannot choose the creator
    const updated = await call('put', `/${created._id}`).send({ ...boat, name: 'Umbenannt', status: 'Retired' });
    expect(updated.status).toBe(200);
    const read = await call('get', `/${created._id}`);
    expect(read.body.boat).toMatchObject({ name: 'Umbenannt', status: 'Retired', createdBy: { name: 'Test inspector' } });
    expect(JSON.stringify(read.body)).not.toMatch(/passwordHash|email/);
  });

  it('stores, serves, keeps and removes a photo', async () => {
    const file = createPng();
    const bad = await call('post', '').send({ ...boat, photo: Buffer.from('<svg/>').toString('base64') });
    expect(bad.status).toBe(400);
    expect(bad.body.error.details[0].field).toBe('photo');
    expect(await Boat.countDocuments()).toBe(0);

    const created = await add({ photo: file.toString('base64') });
    expect(created).not.toHaveProperty('photo');
    expect(created.photoUpdatedAt).toBeTruthy();
    const url = `/${created._id}`;
    const served = await call('get', `${url}/photo`);
    expect(served.headers['content-type']).toBe('image/png');
    expect(served.body.equals(file)).toBe(true);
    expect((await request(app).get(`/api/boats${url}/photo`)).status).toBe(401);
    expect((await call('get', '')).body.boats[0]).not.toHaveProperty('photo');

    await call('put', url).send({ ...boat, name: 'Umbenannt' }); // no photo in the data keeps it
    expect((await call('get', `${url}/photo`)).status).toBe(200);
    // Inspectors without access to the boat do not get its photo either.
    await Boat.updateOne({ _id: created._id }, { assignedInspectors: [admin.user._id] });
    expect((await call('get', `${url}/photo`)).status).toBe(404);
    const removed = await call('put', url, admin).send({ ...boat, photo: null });
    expect(removed.body.boat.photoUpdatedAt).toBeNull();
    expect((await call('get', `${url}/photo`, admin)).status).toBe(404);
  });

  it('rejects invalid and duplicate boats', async () => {
    const bad = await call('post', '').send({ ...boat, type: 'Submarine', yearOfManufacture: 1800 });
    expect(bad.status).toBe(400);
    expect(bad.body.error.details.map((d) => d.field).sort()).toEqual(['type', 'yearOfManufacture']);
    await add();
    const duplicate = await call('post', '').send({ ...boat, identificationNumber: 'TEST-001' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.details[0].field).toBe('identificationNumber');
  });

  it('answers in German, even for rules without their own text', async () => {
    const { body } = await call('get', '?page=abc');
    expect(body.error.message).toBe('Bitte prüfen Sie Ihre Eingaben');
    expect(body.error.details[0].message).toMatch(/Ungültige/);
  });

  it('searches, filters and paginates', async () => {
    await Promise.all([
      add({ name: 'Alpha', identificationNumber: 'A-01' }),
      add({ name: 'Beta', identificationNumber: 'B-01', status: 'Retired' }),
      add({ name: 'Gamma (alt)', identificationNumber: 'C-01', type: 'Tender' }),
    ]);
    const names = async (query) => (await call('get', query)).body.boats.map((b) => b.name);
    expect(await names('?search=b-01')).toEqual(['Beta']);
    expect(await names(`?search=${encodeURIComponent('(alt')}`)).toEqual(['Gamma (alt)']);
    expect(await names('?status=Retired')).toEqual(['Beta']);
    expect(await names('?type=Tender')).toEqual(['Gamma (alt)']);
    const page = (await call('get', '?limit=2&page=2')).body;
    expect(page).toMatchObject({ total: 3, page: 2, pages: 2 });
    expect(page.boats).toHaveLength(1);
    expect((await call('get', '?status[$ne]=x')).body.boats?.length ?? 0).not.toBe(2);
  });

  it('lets only admins delete', async () => {
    const { _id } = await add();
    expect((await call('delete', `/${_id}`)).status).toBe(403);
    expect(await Boat.countDocuments()).toBe(1);
    expect((await call('delete', `/${_id}`, admin)).status).toBe(204);
    expect((await call('get', `/${_id}`)).status).toBe(404);
  });

  it('keeps boats that have records', async () => {
    const { _id } = await add();
    await MaintenanceIssue.create({ boat: _id, reportedBy: inspector.user.id, category: 'Other', description: 'Test issue' });
    expect((await call('delete', `/${_id}`, admin)).status).toBe(409);
    expect(await Boat.countDocuments()).toBe(1);
  });

  it('answers clearly for bad and unknown ids', async () => {
    expect((await call('get', '/not-an-id')).status).toBe(400);
    expect((await call('get', `/${'0'.repeat(24)}`)).status).toBe(404);
  });
});
