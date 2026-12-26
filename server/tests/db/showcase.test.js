import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Boat, Inspection, MaintenanceIssue, User } from '../../src/models/index.js';
import { idOf, seedShowcase } from '../../src/seed/seedShowcase.js';
import { BOATS, INSPECTIONS, USERS } from '../../src/seed/showcaseData.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const passwords = { SEED_ADMIN_PASSWORD: 'admin-test-password', SEED_INSPECTOR_PASSWORD: 'inspector-test-password' };
const counts = () => Promise.all([User, Boat, Inspection, MaintenanceIssue].map((model) => model.countDocuments()));

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(clearTestDatabase);

describe('linked demo data', () => {
  it('has the requested size and variety', async () => {
    const added = await seedShowcase(passwords);
    expect(added).toMatchObject({ users: USERS.length, boats: BOATS.length, inspections: INSPECTIONS.length });
    expect(added.issues).toBeGreaterThanOrEqual(10);
    const roles = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
    expect(roles).toEqual([{ _id: 'admin', count: 1 }, { _id: 'inspector', count: 2 }, { _id: 'technician', count: 3 }]);
    expect((await Inspection.distinct('status')).sort()).toEqual(['Completed', 'In progress']);
    expect((await Inspection.distinct('outcome')).sort()).toEqual(['Incomplete', 'No problems reported', 'Problems reported']);
    expect((await MaintenanceIssue.distinct('status')).sort()).toEqual(['In progress', 'Open', 'Resolved']);
  });

  it('links every record, in a possible order of time', async () => {
    await seedShowcase(passwords);
    const issues = await MaintenanceIssue.find().populate('boat inspection reportedBy assignedTo');
    for (const { boat, inspection, reportedBy, assignedTo, history, createdAt, category, description } of issues) {
      expect(inspection.boat).toEqual(boat._id);
      expect(inspection.inspector).toEqual(reportedBy._id);
      if (assignedTo) expect(assignedTo.role).toBe('technician');
      if (category !== 'Other') expect(inspection.checklist.some((item) => description === `${item.label}: ${item.problemDescription}`)).toBe(true);
      const times = [inspection.createdAt, createdAt, ...history.map((event) => event.at), new Date()].map(Number);
      expect(times).toEqual([...times].sort((a, b) => a - b));
    }
    const boats = new Map((await Boat.find()).map((boat) => [boat.id, boat.name]));
    for (const inspection of await Inspection.find()) expect(boats.get(String(inspection.boat))).toBe(inspection.boatSnapshot.name);
  });

  it('adds nothing twice, keeps changes and fills gaps', async () => {
    await seedShowcase(passwords);
    const before = await counts();
    await User.updateOne({ _id: idOf('emre.aydin') }, { name: 'Geändert' });
    expect(await seedShowcase(passwords)).toEqual({ users: 0, boats: 0, inspections: 0, issues: 0 });
    expect(await counts()).toEqual(before);
    expect((await User.findById(idOf('emre.aydin'))).name).toBe('Geändert');
    await Inspection.deleteOne({ _id: idOf('kormoran-2') });
    expect(await seedShowcase(passwords)).toMatchObject({ inspections: 1, issues: 0 });
  });

  it('leaves foreign records alone and stops on a conflict', async () => {
    const { user } = await createUser('inspector', 'emre.aydin');
    await expect(seedShowcase(passwords)).rejects.toThrow(/nichts geändert/);
    expect(await counts()).toEqual([1, 0, 0, 0]);
    expect((await User.findById(user._id)).role).toBe('inspector');
  });

  it('keeps the access rules', async () => {
    await seedShowcase(passwords);
    const app = buildApp();
    const login = async (name, password) => request(app).post('/api/auth/login').send({ email: `${name}@example.com`, password });
    const get = async (name, path) => {
      const { body } = await login(name, passwords.SEED_INSPECTOR_PASSWORD);
      return request(app).get(`/api${path}`).set('Authorization', `Bearer ${body.token}`);
    };
    const own = (await get('emre.aydin', '/issues')).body;
    expect(own.total).toBe(await MaintenanceIssue.countDocuments({ assignedTo: idOf('emre.aydin') }));
    expect((await get('emre.aydin', '/inspections')).status).toBe(403);
    const visible = (await get('jonas.petersen', '/boats')).body.boats.map((boat) => boat.name);
    expect(visible).toContain('Eisvogel');
    expect(visible).not.toContain('Delfin');
    expect((await login('tobias.kranz', passwords.SEED_INSPECTOR_PASSWORD)).status).toBe(403);
  });
});
