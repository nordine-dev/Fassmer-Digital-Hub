import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Boat, User } from '../../src/models/index.js';
import { DEMO_BOATS } from '../../src/seed/demoData.js';
import { seedDatabase } from '../../src/seed/seedDatabase.js';
import { authenticate } from '../../src/services/authService.js';
import { clearTestDatabase, closeTestDatabase, createUser, openTestDatabase } from '../helpers/testDatabase.js';

const passwords = { SEED_ADMIN_PASSWORD: 'admin-test-password', SEED_INSPECTOR_PASSWORD: 'inspector-test-password' };

beforeAll(openTestDatabase);
afterAll(closeTestDatabase);
beforeEach(clearTestDatabase);

describe('demo data', () => {
  it('creates working accounts and boats, then refuses to run again', async () => {
    await seedDatabase(passwords);
    const admin = await authenticate({ email: 'admin@example.com', password: passwords.SEED_ADMIN_PASSWORD });
    const inspector = await authenticate({ email: 'inspector@example.com', password: passwords.SEED_INSPECTOR_PASSWORD });
    expect([admin.role, inspector.role]).toEqual(['admin', 'inspector']);
    await expect(seedDatabase(passwords)).rejects.toThrow(/enthält bereits Daten/);
    expect(await Boat.countDocuments()).toBe(DEMO_BOATS.length);
  });

  it('leaves existing data alone', async () => {
    await createUser('inspector');
    await expect(seedDatabase(passwords)).rejects.toThrow(/nichts geändert/);
    expect([await User.countDocuments(), await Boat.countDocuments()]).toEqual([1, 0]);
  });

  it('requires strong, different passwords', async () => {
    await expect(seedDatabase({ ...passwords, SEED_ADMIN_PASSWORD: '' })).rejects.toThrow(/SEED_ADMIN_PASSWORD/);
    await expect(seedDatabase({ SEED_ADMIN_PASSWORD: 'same-password-x', SEED_INSPECTOR_PASSWORD: 'same-password-x' })).rejects.toThrow(/unterschiedliche/);
    expect(await User.countDocuments()).toBe(0);
  });
});
