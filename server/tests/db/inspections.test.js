import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuditLog, Boat, Inspection, MaintenanceIssue } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const app = buildApp();
const today = new Date().toISOString().slice(0, 10);
let admin;
let owner;
let other;
let boat;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  [admin, owner, other] = await Promise.all([createUser('admin'), createUser('inspector', 'owner'), createUser('inspector', 'other')]);
  boat = await addBoat('T-001');
});

const addBoat = (identificationNumber, overrides) =>
  Boat.create({ name: 'Testboot', identificationNumber, type: 'Tender', manufacturer: 'Example Marine Works', yearOfManufacture: 2020, createdBy: admin.user._id, ...overrides });
const call = (method, url, who = owner) => request(app)[method](`/api/inspections${url}`).set(who.auth);
const start = (body, who) => call('post', '', who).send({ boatId: boat.id, inspectionDate: today, ...body });
const begin = async () => (await start()).body.inspection;
/** Request body with every item OK, except for overrides by position. */
const answers = (inspection, overrides = {}) => ({
  generalNotes: 'Test',
  items: inspection.checklist.map((item, i) => ({ id: item._id, result: 'OK', ...overrides[i] })),
});

describe('starting an inspection', () => {
  it('links the boat and starts with everything not checked', async () => {
    const res = await start({ status: 'Completed', inspectorName: 'Someone else' });
    expect(res.status).toBe(201);
    expect(res.body.inspection).toMatchObject({
      boat: boat.id, status: 'In progress', outcome: 'Incomplete', inspectorName: 'Test owner', boatSnapshot: { identificationNumber: 'T-001' },
    });
    expect(res.body.inspection.checklist.every((item) => item.result === 'Not checked')).toBe(true);
  });

  it('allows one open inspection per boat, even for simultaneous requests', async () => {
    const statuses = (await Promise.all([start(), start({}, other)])).map((r) => r.status);
    expect(statuses.sort()).toEqual([201, 409]);
    expect(await Inspection.countDocuments()).toBe(1);
  });

  it('rejects bad dates, unknown boats and retired boats', async () => {
    const retired = await addBoat('T-002', { status: 'Retired' });
    const statuses = [];
    for (const body of [{ inspectionDate: '2999-01-01' }, { inspectionDate: 'yesterday' }, { boatId: 'x' }, { boatId: { $ne: null } }, { boatId: '0'.repeat(24) }, { boatId: retired.id }]) {
      statuses.push((await start(body)).status);
    }
    expect(statuses).toEqual([400, 400, 400, 400, 404, 409]);
  });
});

describe('recording results', () => {
  it('saves results and notes, but never template fields', async () => {
    const inspection = await begin();
    const body = answers(inspection, { 0: { result: 'Problem', notes: 'Seen twice', category: 'Other', label: 'Hacked' } });
    const res = await call('put', `/${inspection._id}`).send({ ...body, status: 'Completed' });
    expect(res.status).toBe(200);
    const [first] = res.body.inspection.checklist;
    expect(first).toMatchObject({ result: 'Problem', severity: 'Medium', notes: 'Seen twice', label: inspection.checklist[0].label });
    expect(res.body.inspection.status).toBe('In progress');
    expect(res.body.inspection.counts).toMatchObject({ problem: 1, notChecked: 0 });
  });

  it('rejects invalid values and checklists that do not match', async () => {
    const inspection = await begin();
    const save = async (body) => (await call('put', `/${inspection._id}`).send(body)).status;
    const good = answers(inspection);
    expect(await save(answers(inspection, { 0: { result: 'Fine' } }))).toBe(400);
    expect(await save(answers(inspection, { 0: { notes: 'x'.repeat(2001) } }))).toBe(400);
    expect(await save({ ...good, items: good.items.slice(1) })).toBe(400);
    expect(await save({ ...good, items: [good.items[1], ...good.items.slice(1)] })).toBe(400);
    expect(await save({ ...good, items: [{ ...good.items[0], id: '0'.repeat(24) }, ...good.items.slice(1)] })).toBe(400);
  });
});

describe('completing', () => {
  it('names every missing explanation and changes nothing', async () => {
    const inspection = await begin();
    await call('put', `/${inspection._id}`).send(answers(inspection, { 0: { result: 'Problem' }, 1: { result: 'Not checked' } }));
    const res = await call('post', `/${inspection._id}/complete`);
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(['checklist.0.problemDescription', 'checklist.1.notes']);
    expect((await Inspection.findById(inspection._id)).status).toBe('In progress');
    expect(await MaintenanceIssue.countDocuments()).toBe(0);
  });

  it('creates one issue per problem, once, and locks the record', async () => {
    const inspection = await begin();
    const body = answers(inspection, { 0: { result: 'Problem', severity: 'High', problemDescription: 'Loose bracket' }, 1: { result: 'Not checked', notes: 'No access' } });
    await call('put', `/${inspection._id}`).send(body);
    const attempts = await Promise.all([call('post', `/${inspection._id}/complete`), call('post', `/${inspection._id}/complete`)]);
    expect(attempts.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(attempts.find((r) => r.status === 200).body.inspection).toMatchObject({ status: 'Completed', outcome: 'Problems reported' });
    const issues = await MaintenanceIssue.find();
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ severity: 'High', category: 'Battery system', status: 'Open' });
    expect(issues[0].description).toContain('Loose bracket');
    expect((await call('put', `/${inspection._id}`, admin).send(body)).status).toBe(409);
    expect((await call('delete', `/${inspection._id}`, admin)).status).toBe(409);
    expect((await start()).status).toBe(201); // the boat can be inspected again
  });

  it('keeps old records unchanged when the boat is edited', async () => {
    const inspection = await begin();
    await Boat.updateOne({ _id: boat._id }, { name: 'Renamed' });
    expect((await call('get', `/${inspection._id}`)).body.inspection.boatSnapshot.name).toBe('Testboot');
    expect((await request(app).delete(`/api/boats/${boat.id}`).set(admin.auth)).status).toBe(409);
  });
});

describe('deleting completed inspections', () => {
  const finish = async () => {
    const inspection = await begin();
    await call('put', `/${inspection._id}`).send(answers(inspection, { 0: { result: 'Problem', severity: 'High', problemDescription: 'Loose bracket' } }));
    await call('post', `/${inspection._id}/complete`);
    return `/${inspection._id}/completed`;
  };

  it('removes the record with its issues only, and leaves an audit entry', async () => {
    const url = await finish();
    const unrelated = await MaintenanceIssue.create({ boat: boat._id, reportedBy: owner.user._id, category: 'Other', description: 'Another issue' });
    expect((await call('delete', url, admin)).status).toBe(204);
    expect(await Inspection.countDocuments()).toBe(0);
    expect((await MaintenanceIssue.find()).map((issue) => issue.id)).toEqual([unrelated.id]);
    expect(await AuditLog.find()).toMatchObject([{ action: 'inspection.deleted', actorName: 'Test admin', target: null }]);
    expect((await AuditLog.findOne()).targetName).toMatch(/^Testboot, \d\d\.\d\d\.\d{4}, Test owner$/);
    expect((await call('delete', url, admin)).status).toBe(404);
  });

  it('is refused to inspectors, and for open inspections', async () => {
    const url = await finish();
    expect((await call('delete', url)).status).toBe(403);
    const open = await begin();
    expect((await call('delete', `/${open._id}/completed`, admin)).status).toBe(409);
    expect(await Inspection.countDocuments()).toBe(2);
    expect(await MaintenanceIssue.countDocuments()).toBe(1);
    expect(await AuditLog.countDocuments()).toBe(0);
  });
});

describe('access', () => {
  it('requires sign-in everywhere', async () => {
    const id = '0'.repeat(24);
    const api = request(app);
    const responses = await Promise.all([
      api.get('/api/inspections'), api.post('/api/inspections'), api.get(`/api/inspections/${id}`), api.put(`/api/inspections/${id}`),
      api.post(`/api/inspections/${id}/complete`), api.delete(`/api/inspections/${id}`), api.delete(`/api/inspections/${id}/completed`), api.get('/api/dashboard'),
    ]);
    expect(new Set(responses.map((r) => r.status))).toEqual(new Set([401]));
  });

  it('lets others view but only the owner or an admin change', async () => {
    const inspection = await begin();
    const url = `/${inspection._id}`;
    expect((await call('get', url, other)).status).toBe(200);
    expect((await call('put', url, other).send(answers(inspection))).status).toBe(403);
    expect((await call('post', `${url}/complete`, other)).status).toBe(403);
    expect((await call('delete', url, other)).status).toBe(403);
    expect((await call('put', url, admin).send(answers(inspection))).status).toBe(200);
    expect((await call('delete', url)).status).toBe(204);
    expect((await call('get', url)).status).toBe(404);
  });
});

describe('history', () => {
  it('filters by boat, status and outcome, newest first', async () => {
    const second = await addBoat('T-002');
    const first = (await start({ inspectionDate: '2025-01-10' })).body.inspection;
    await call('put', `/${first._id}`).send(answers(first));
    await call('post', `/${first._id}/complete`);
    await start({ inspectionDate: '2025-06-10' });
    await start({ boatId: second.id });
    const list = async (query) => (await call('get', query)).body;
    const history = await list(`?boat=${boat.id}`);
    expect(history.inspections.map((i) => i.inspectionDate.slice(0, 10))).toEqual(['2025-06-10', '2025-01-10']);
    expect(history.inspections[0].checklist).toBeUndefined();
    expect((await list('?status=In progress')).total).toBe(2);
    expect((await list('?outcome=No problems reported')).total).toBe(1);
    expect((await call('get', '?status=Nope')).status).toBe(400);
  });
});
