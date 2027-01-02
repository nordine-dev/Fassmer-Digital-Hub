import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuditLog, Boat, MaintenanceIssue } from '../../src/models/index.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

let app;
let admin;
let reporter;
let other;
let boat;
let issue;

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(async () => {
  app = buildApp(); // new rate limit counters
  await clearTestDatabase();
  [admin, reporter, other] = await Promise.all([createUser('admin'), createUser('inspector', 'reporter'), createUser('inspector', 'other')]);
  boat = await Boat.create({ name: 'Testboot', identificationNumber: 'T-001', type: 'Tender', manufacturer: 'Example Marine Works', yearOfManufacture: 2020, createdBy: admin.user._id });
  issue = await report();
});

const report = (overrides) =>
  MaintenanceIssue.create({ boat: boat._id, reportedBy: reporter.user._id, category: 'Emergency lighting', description: 'Interior light: does not turn on', severity: 'High', ...overrides });
const call = (method, url, who = reporter) => request(app)[method](`/api${url}`).set(who.auth);
const act = (action, notes, who, id = issue.id) => call('post', `/issues/${id}/${action}`, who).send({ notes });

describe('resolving problems', () => {
  it('stores notes, date and user, ignoring values sent by the client', async () => {
    const before = Date.now();
    const res = await call('post', `/issues/${issue.id}/resolve`).send({ notes: '  Lamp replaced  ', byName: 'Someone', at: '2000-01-01', severity: 'Low' });
    expect(res.status).toBe(200);
    const saved = await MaintenanceIssue.findById(issue.id);
    expect(saved).toMatchObject({ status: 'Resolved', severity: 'High' });
    expect(saved.history).toHaveLength(1);
    expect(saved.history[0]).toMatchObject({ type: 'Resolved', notes: 'Lamp replaced', byName: 'Test reporter' });
    expect(saved.history[0].by.equals(reporter.user._id)).toBe(true);
    expect(saved.history[0].at.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('allows the reporter and admins only', async () => {
    expect((await act('resolve', 'Not my problem', other)).status).toBe(403);
    expect((await MaintenanceIssue.findById(issue.id)).status).toBe('Open');
    expect((await act('resolve', 'Checked by admin', admin)).status).toBe(200);
  });

  it('requires notes', async () => {
    for (const notes of [undefined, '', '   ok   ', { $ne: '' }, 'x'.repeat(2001)]) {
      expect((await act('resolve', notes)).status).toBe(400);
    }
  });

  it('resolves once, even for simultaneous requests', async () => {
    const results = await Promise.all([act('resolve', 'First fix'), act('resolve', 'Second fix', admin)]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await MaintenanceIssue.findById(issue.id)).history).toHaveLength(1);
  });

  it('keeps every resolution when an admin reopens a problem', async () => {
    expect((await act('reopen', 'Not resolved yet', admin)).status).toBe(409);
    await act('resolve', 'Lamp replaced');
    expect((await act('reopen', 'Still faulty')).status).toBe(403);
    expect((await act('reopen', 'Failed again', admin)).body.issue.status).toBe('Open');
    const res = await act('resolve', 'Wiring repaired');
    expect(res.body.issue.history.map((e) => [e.type, e.notes])).toEqual([['Resolved', 'Lamp replaced'], ['Reopened', 'Failed again'], ['Resolved', 'Wiring repaired']]);
  });

  it('cannot be marked as resolved without a resolution', async () => {
    issue.status = 'Resolved';
    await expect(issue.save()).rejects.toThrow(/Behebungsvermerk/);
  });
});

describe('deleting problems', () => {
  it('is for admins only, removes one problem and leaves an audit entry', async () => {
    const kept = await report();
    expect((await call('delete', `/issues/${issue.id}`)).status).toBe(403);
    expect((await call('delete', `/issues/${issue.id}`, admin)).status).toBe(204);
    expect((await MaintenanceIssue.find()).map(({ id }) => id)).toEqual([kept.id]);
    const log = await AuditLog.find();
    expect(log).toMatchObject([{ action: 'issue.deleted', actorName: 'Test admin', target: null }]);
    expect(log[0].targetName).toMatch(/^Testboot, Notbeleuchtung, gemeldet am /);
    expect((await call('delete', `/issues/${issue.id}`, admin)).status).toBe(404);
    expect(await AuditLog.countDocuments()).toBe(1);
  });
});

describe('problem history', () => {
  it('lists open and resolved problems with filters', async () => {
    await report({ category: 'Battery system', severity: 'Low' });
    await act('resolve', 'Lamp replaced');
    const total = async (query) => (await call('get', `/issues${query}`, other)).body.total;
    expect([await total(''), await total('?status=Open'), await total('?status=Resolved'), await total('?severity=High'), await total('?category=Battery system'), await total(`?boat=${boat.id}`)]).toEqual([2, 1, 1, 1, 1, 2]);
    expect((await call('get', '/issues?status=Gone')).status).toBe(400);
    const { body } = await call('get', `/issues/${issue.id}`, other);
    expect(body.issue).toMatchObject({ boat: { name: 'Testboot' }, reportedBy: { name: 'Test reporter' } });
    expect(JSON.stringify(body)).not.toMatch(/passwordHash|@example/);
  });

  it('answers clearly for bad and unknown ids', async () => {
    expect((await call('get', '/issues/nope')).status).toBe(400);
    expect((await call('get', `/issues/${'0'.repeat(24)}`)).status).toBe(404);
  });
});

describe('AI endpoints', () => {
  it('require sign-in, like all problem endpoints', async () => {
    const api = request(app);
    const responses = await Promise.all([
      api.get('/api/issues'), api.get(`/api/issues/${issue.id}`), api.post(`/api/issues/${issue.id}/resolve`), api.post(`/api/issues/${issue.id}/reopen`),
      api.post(`/api/issues/${issue.id}/suggestion`), api.post('/api/ai/analyze'), api.get('/api/ai/summary'),
    ]);
    expect(new Set(responses.map((r) => r.status))).toEqual(new Set([401]));
  });

  it('store a suggestion without touching status, severity or history', async () => {
    const res = await call('post', `/issues/${issue.id}/suggestion`);
    expect(res.status).toBe(200);
    expect(res.body.aiDisclaimer).toMatch(/keine offizielle Sicherheitsanweisung/);
    const saved = await MaintenanceIssue.findById(issue.id);
    expect(saved.aiSuggestion).toMatchObject({ source: 'demo', technicianRequired: true });
    expect(saved).toMatchObject({ status: 'Open', severity: 'High' });
    expect(saved.history).toHaveLength(0);
    expect((await call('post', `/issues/${issue.id}/suggestion`, other)).status).toBe(403);
    await act('resolve', 'Lamp replaced');
    expect((await call('post', `/issues/${issue.id}/suggestion`)).status).toBe(409);
  });

  it('do not store a request for clarification', async () => {
    const vague = await report({ description: 'Something here' });
    const res = await call('post', `/issues/${vague.id}/suggestion`);
    expect(res.body.analysis.status).toBe('needs_clarification');
    expect((await MaintenanceIssue.findById(vague.id)).aiSuggestion).toBeNull();
  });

  it('summarise open problems only', async () => {
    expect((await call('get', '/ai/summary')).body).toMatchObject({ total: 1, included: 1, result: { source: 'demo' } });
    await act('resolve', 'Lamp replaced');
    expect((await call('get', '/ai/summary')).body).toEqual({ total: 0, included: 0, result: null });
  });

  it('validate input and limit requests per user', async () => {
    expect((await call('post', '/ai/analyze').send({ description: 'x' })).status).toBe(400);
    const send = () => call('post', '/ai/analyze').send({ description: 'The light is broken' });
    const statuses = (await Promise.all(Array.from({ length: 20 }, send))).map((r) => r.status);
    expect(statuses.filter((s) => s === 200)).toHaveLength(19);
    expect(statuses.filter((s) => s === 429)).toHaveLength(1);
    expect((await call('post', '/ai/analyze', other).send({ description: 'The light is broken' })).status).toBe(200);
  });
});
