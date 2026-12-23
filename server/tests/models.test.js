import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { Boat } from '../src/models/Boat.js';
import { Inspection } from '../src/models/Inspection.js';
import { MaintenanceIssue } from '../src/models/MaintenanceIssue.js';
import { User } from '../src/models/User.js';

// Schema validation runs in memory, so these tests need no database.
const id = () => new mongoose.Types.ObjectId();
const errorsOf = async (doc) => {
  try {
    await doc.validate();
    return [];
  } catch (error) {
    return Object.keys(error.errors);
  }
};
const boat = {
  name: 'Nordlicht 1',
  identificationNumber: 'lb-0001',
  type: 'Enclosed lifeboat',
  manufacturer: 'Example Marine Works',
  yearOfManufacture: 2019,
};
const inspection = (item, status = 'In progress') =>
  new Inspection({
    boat: id(),
    boatSnapshot: boat,
    inspector: id(),
    inspectorName: 'Demo Inspector',
    status,
    checklist: [{ category: 'Battery system', label: 'Terminals', ...item }],
  });

describe('models', () => {
  it('normalises and validates boats', async () => {
    const valid = new Boat({ ...boat, createdBy: id() });
    expect(await errorsOf(valid)).toEqual([]);
    expect(valid.identificationNumber).toBe('LB-0001');
    const invalid = new Boat({ ...boat, type: 'Submarine', yearOfManufacture: 3000, createdBy: id() });
    expect((await errorsOf(invalid)).sort()).toEqual(['type', 'yearOfManufacture']);
  });

  it('never serialises the password hash', () => {
    const user = new User({ name: 'Demo', email: 'A@Example.com', passwordHash: 'secret' });
    expect(user.email).toBe('a@example.com');
    expect(JSON.stringify(user)).not.toContain('secret');
  });

  it('requires a description for problems on completion', async () => {
    expect(await errorsOf(inspection({ result: 'Problem' }))).toEqual([]);
    expect(await errorsOf(inspection({ result: 'Problem' }, 'Completed'))).toEqual(['checklist.0.problemDescription']);
    expect(await errorsOf(inspection({ result: 'Problem', problemDescription: 'Corroded' }, 'Completed'))).toEqual([]);
  });

  it('derives outcome, counts and severity', async () => {
    const outcomeOf = async (item, status) => {
      const doc = inspection(item, status);
      await doc.validate();
      return doc.outcome;
    };
    expect(await outcomeOf({ result: 'OK' })).toBe('Incomplete');
    expect(await outcomeOf({ result: 'OK' }, 'Completed')).toBe('No problems reported');
    expect(await outcomeOf({ notes: 'No access' }, 'Completed')).toBe('Incomplete');
    const problem = inspection({ result: 'Problem', problemDescription: 'Corroded' }, 'Completed');
    await problem.validate();
    expect(problem).toMatchObject({ outcome: 'Problems reported', counts: { ok: 0, problem: 1, notChecked: 0 } });
    expect(problem.checklist[0].severity).toBe('Medium');
    problem.checklist[0].result = 'OK';
    await problem.validate();
    expect(problem.checklist[0]).toMatchObject({ severity: null, problemDescription: '' });
  });

  it('requires a reason for unchecked items only on completion', async () => {
    expect(await errorsOf(inspection({}))).toEqual([]);
    expect(await errorsOf(inspection({}, 'Completed'))).toContain('checklist.0.notes');
    expect(await errorsOf(inspection({ notes: 'No access' }, 'Completed'))).toEqual([]);
  });

  it('requires a boat, reporter and description for issues', async () => {
    const issue = new MaintenanceIssue({ category: 'Other' });
    expect((await errorsOf(issue)).sort()).toEqual(['boat', 'description', 'reportedBy']);
  });
});
