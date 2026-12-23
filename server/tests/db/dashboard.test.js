import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Boat, Inspection, MaintenanceIssue } from '../../src/models/index.js';
import { seedDatabase } from '../../src/seed/seedDatabase.js';
import { seedInspections } from '../../src/seed/seedInspections.js';
import { buildApp, clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const passwords = { SEED_ADMIN_PASSWORD: 'admin-test-password', SEED_INSPECTOR_PASSWORD: 'inspector-test-password' };
const app = buildApp();

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(clearTestDatabase);

const load = async () => {
  const viewer = await createUser('inspector', 'viewer');
  return (await request(app).get('/api/dashboard').set(viewer.auth)).body;
};

describe('dashboard', () => {
  it('shows zeros for an empty database', async () => {
    const data = await load();
    expect(data.totals).toEqual({ boats: 0, completed: 0, inProgress: 0, problems: 0, problemsResolved: 0, neverInspected: 0 });
    expect(data.inspectionsByMonth).toHaveLength(6);
    expect(data.recent).toEqual([]);
  });

  it('matches the demo data and leaves out resolved problems', async () => {
    await seedDatabase(passwords);
    expect(await seedInspections()).toEqual({ inspections: 7, issues: 6 });
    // updateOne skips the resolution rules, which issues.test.js covers.
    await MaintenanceIssue.updateOne({ category: 'Communication equipment' }, { status: 'Resolved' });
    const data = await load();
    // Eight boats: five inspected, one retired, so two are still waiting.
    expect(data.totals).toEqual({ boats: 8, completed: 6, inProgress: 1, problems: 5, problemsResolved: 1, neverInspected: 2 });
    expect(data.inspectionsByMonth.map((m) => m.completed)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(data.inspectionsByMonth.map((m) => m.withProblems)).toEqual([0, 1, 1, 0, 1, 1]);
    expect(data.problemsByCategory.find((c) => c.name === 'Battery system').count).toBe(2);
    expect(data.recent).toHaveLength(6);
  });

  it('adds demo inspections only once, and only to the demo boats', async () => {
    await expect(seedInspections()).rejects.toThrow(/fehlt/);
    await seedDatabase(passwords);
    await seedInspections();
    await expect(seedInspections()).rejects.toThrow(/nichts geändert/);
    expect([await Inspection.countDocuments(), await Boat.countDocuments()]).toEqual([7, 8]);
  });
});
