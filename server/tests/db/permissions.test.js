import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Boat, Inspection, MaintenanceIssue } from '../../src/models/index.js';
import { createChecklist } from '../../src/config/checklistTemplate.js';
import { buildApp, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const app = buildApp();
const today = new Date().toISOString().slice(0, 10);
const none = '0'.repeat(24);
const users = {};
let open; // no assignment
let mine; // assigned to "inspector"
let foreign; // assigned to "colleague"
let foreignInspection;
let foreignIssue;
let issue;

const newBoat = (identificationNumber, assignedInspectors = []) =>
  Boat.create({ name: identificationNumber, identificationNumber, type: 'Tender', manufacturer: 'Example', yearOfManufacture: 2020, createdBy: users.admin.user._id, assignedInspectors });
const newIssue = (boat, overrides) =>
  MaintenanceIssue.create({ boat: boat._id, reportedBy: users.colleague.user._id, category: 'Other', description: 'Test problem', ...overrides });

beforeAll(async () => {
  await openTestDatabase();
  for (const [name, role] of Object.entries({ admin: 'admin', inspector: 'inspector', colleague: 'inspector', technician: 'technician', helper: 'technician' })) users[name] = await createUser(role, name);
  [open, mine, foreign] = await Promise.all([newBoat('OPEN'), newBoat('MINE', [users.inspector.user._id]), newBoat('FOREIGN', [users.colleague.user._id])]);
  foreignInspection = await Inspection.create({
    boat: foreign._id, boatSnapshot: { name: 'F', identificationNumber: 'FOREIGN', type: 'Tender', manufacturer: 'Example', yearOfManufacture: 2020 },
    inspector: users.colleague.user._id, inspectorName: 'Test colleague', status: 'Completed', completedAt: new Date(), checklist: createChecklist().map((item) => ({ ...item, result: 'OK' })),
  });
  [foreignIssue, issue] = await Promise.all([newIssue(foreign), newIssue(open, { assignedTo: users.technician.user._id })]);
});
afterAll(closeTestDatabase);

const call = (who, method, url, body) => {
  const req = request(app)[method](`/api${url}`);
  if (who) req.set(users[who].auth);
  return body ? req.send(body) : req;
};
const status = async (...args) => (await call(...args)).status;

// Every restricted address and the roles that may use it. Unknown ids and empty bodies keep
// the calls harmless: allowed roles get 200, 400 or 404, but never 401 or 403.
const RULES = [
  ['admin', ['get', '/users'], ['post', '/users'], ['get', `/users/${none}`], ['put', `/users/${none}`], ['put', `/users/${none}/role`], ['put', `/users/${none}/status`], ['post', `/users/${none}/reset-password`]],
  ['admin', ['get', '/audit'], ['get', '/settings'], ['put', '/settings/company', { email: 'x' }], ['put', '/settings/report'], ['put', '/settings/general'], ['put', '/settings/security'], ['put', '/settings/logo']],
  ['admin', ['delete', `/boats/${none}`], ['put', `/boats/${none}/inspectors`], ['put', `/issues/${none}/technician`], ['post', `/issues/${none}/reopen`], ['delete', `/issues/${none}`], ['delete', `/inspections/${none}/completed`]],
  ['admin inspector', ['get', '/boats'], ['post', '/boats'], ['get', `/boats/${none}`], ['put', `/boats/${none}`]],
  ['admin inspector', ['get', '/inspections'], ['post', '/inspections'], ['get', `/inspections/${none}`], ['get', `/inspections/${none}/pdf`], ['put', `/inspections/${none}`], ['post', `/inspections/${none}/complete`], ['delete', `/inspections/${none}`]],
  ['admin inspector', ['post', '/ai/analyze'], ['get', '/ai/summary'], ['post', `/issues/${none}/suggestion`]],
  ['admin inspector technician', ['get', '/dashboard'], ['get', '/issues'], ['get', `/issues/${none}`], ['post', `/issues/${none}/start`], ['post', `/issues/${none}/notes`], ['post', `/issues/${none}/resolve`]],
].flatMap(([roles, ...routes]) => routes.map(([method, url, body]) => ({ roles: roles.split(' '), method, url, body })));

describe('access to every address', () => {
  it.each(RULES)('$method $url: $roles', async ({ roles, method, url, body }) => {
    const [guest, admin, inspector, technician] = await Promise.all([null, 'admin', 'inspector', 'technician'].map((who) => status(who, method, url, body)));
    expect(guest).toBe(401);
    for (const [role, result] of Object.entries({ admin, inspector, technician })) {
      if (roles.includes(role)) expect([200, 400, 404], `${role} ${result}`).toContain(result);
      else expect(result, role).toBe(403);
    }
  });
});

describe('inspectors', () => {
  it('see open boats and their own, but not those of colleagues', async () => {
    const list = async (who) => (await call(who, 'get', '/boats')).body.boats.map((b) => b.name);
    expect(await list('inspector')).toEqual(['MINE', 'OPEN']);
    expect(await list('admin')).toEqual(['FOREIGN', 'MINE', 'OPEN']);
    expect((await call('inspector', 'get', '/boats?search=F')).body.boats).toEqual([]);
    expect(await status('inspector', 'get', `/boats/${foreign.id}`)).toBe(404);
    expect(await status('inspector', 'put', `/boats/${foreign.id}`, { name: 'X', identificationNumber: 'XXX', type: 'Tender', manufacturer: 'E', yearOfManufacture: 2020, status: 'Retired' })).toBe(404);
    expect(await status('inspector', 'post', '/inspections', { boatId: foreign.id, inspectionDate: today })).toBe(404);
  });

  it('do not reach records of those boats either', async () => {
    expect((await call('inspector', 'get', '/inspections')).body.total).toBe(0);
    for (const url of ['', '/pdf']) expect(await status('inspector', 'get', `/inspections/${foreignInspection.id}${url}`)).toBe(404);
    expect((await call('inspector', 'get', '/issues')).body.issues.map((i) => i._id)).toEqual([issue.id]);
    expect(await status('inspector', 'get', `/issues/${foreignIssue.id}`)).toBe(404);
    expect((await call('inspector', 'get', '/ai/summary')).body.total).toBe(1);
    const { totals } = (await call('inspector', 'get', '/dashboard')).body;
    expect(totals).toMatchObject({ boats: 2, completed: 0, problems: 1 });
  });

  it('cannot assign boats to themselves', async () => {
    const values = { name: 'OPEN', identificationNumber: 'OPEN', type: 'Tender', manufacturer: 'Example', yearOfManufacture: 2020, status: 'In service', assignedInspectors: [users.inspector.user.id] };
    expect(await status('inspector', 'put', `/boats/${open.id}`, values)).toBe(200);
    expect((await Boat.findById(open.id)).assignedInspectors).toHaveLength(0);
  });

  it('download the PDF of their own inspections', async () => {
    const res = await call('colleague', 'get', `/inspections/${foreignInspection.id}/pdf`).buffer(true).parse((r, done) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c)).on('end', () => done(null, Buffer.concat(chunks)));
    });
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.headers['content-disposition']).toContain('Pruefbericht-FOREIGN-');
    expect(res.body.subarray(0, 5).toString()).toBe('%PDF-');
  });
});

describe('assignments by admins', () => {
  it('accept only active accounts with the right role', async () => {
    const assign = (ids) => status('admin', 'put', `/boats/${mine.id}/inspectors`, { inspectorIds: ids });
    expect(await assign([users.technician.user.id])).toBe(400);
    expect(await assign([none])).toBe(400);
    expect(await assign([users.inspector.user.id, users.colleague.user.id])).toBe(200);
    expect(await status('colleague', 'get', `/boats/${mine.id}`)).toBe(200);
    expect(await status('admin', 'put', `/issues/${issue.id}/technician`, { technicianId: users.inspector.user.id })).toBe(400);
  });
});

describe('technicians', () => {
  it('see and work on assigned problems only', async () => {
    const act = (who, action, id = issue.id, notes = 'Ersatzteil bestellt') => status(who, 'post', `/issues/${id}/${action}`, { notes });
    expect((await call('technician', 'get', '/issues')).body.issues.map((i) => i._id)).toEqual([issue.id]);
    expect((await call('technician', 'get', '/issues?assigned=none')).body.issues.map((i) => i._id)).toEqual([issue.id]);
    expect(await status('technician', 'get', `/issues/${foreignIssue.id}`)).toBe(404);
    for (const action of ['start', 'notes', 'resolve']) {
      expect(await act('technician', action, foreignIssue.id)).toBe(404);
      expect(await act('inspector', action)).toBe(403); // neither reporter nor assigned
    }
    expect(await act('technician', 'start')).toBe(200);
    expect(await act('technician', 'start')).toBe(409);
    expect(await act('technician', 'notes')).toBe(200);
    expect((await call('technician', 'get', '/dashboard')).body).toMatchObject({ role: 'technician', issuesByStatus: [{ count: 0 }, { count: 1 }, { count: 0 }] });

    // Handing over removes access at once.
    expect(await status('admin', 'put', `/issues/${issue.id}/technician`, { technicianId: users.helper.user.id })).toBe(200);
    expect(await act('technician', 'notes')).toBe(404);
    expect(await act('helper', 'resolve')).toBe(200);
    expect(await act('helper', 'notes')).toBe(409);
    const saved = await MaintenanceIssue.findById(issue.id);
    expect(saved.status).toBe('Resolved');
    expect(saved.history.map((e) => [e.type, e.byName])).toEqual([['Started', 'Test technician'], ['Note', 'Test technician'], ['Assigned', 'Test admin'], ['Resolved', 'Test helper']]);
  });
});
