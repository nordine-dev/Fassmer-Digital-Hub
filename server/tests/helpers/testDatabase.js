import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from '../../src/app.js';
import { connectDatabase, disconnectDatabase, getDatabaseError } from '../../src/config/database.js';
import { loadEnv } from '../../src/config/env.js';
import mongoose from '../../src/config/mongoose.js';
import * as models from '../../src/models/index.js';
import { createToken } from '../../src/services/authService.js';

export const TEST_DATABASE = 'boat_inspection_test';
const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.env');

// A fixed test secret: the real JWT_SECRET is never used in tests.
export const testEnv = loadEnv({ JWT_SECRET: 'test-secret-'.repeat(4) });
export const buildApp = () => createApp(testEnv);

/** Last line of defence before anything is written or cleared. */
export function assertTestDatabase(name = mongoose.connection.db?.databaseName) {
  if (name !== TEST_DATABASE) throw new Error(`Refusing to run: tests may only use ${TEST_DATABASE}`);
}

export async function openTestDatabase() {
  const { MONGODB_URI } = dotenv.config({ path: envFile, quiet: true, processEnv: {} }).parsed ?? {};
  if (!MONGODB_URI) throw new Error('Database tests need MONGODB_URI in server/.env');
  loadEnv({ JWT_SECRET: testEnv.JWT_SECRET, MONGODB_URI }); // Atlas addresses only
  // Only connecting is retried, to survive short network drops. Tests themselves never are.
  let connected = false;
  for (let attempt = 1; attempt <= 3 && !connected; attempt += 1) {
    connected = await connectDatabase(MONGODB_URI, { dbName: TEST_DATABASE });
  }
  if (!connected) throw new Error(getDatabaseError());
  await clearTestDatabase();
}

export async function clearTestDatabase() {
  assertTestDatabase();
  await Promise.all(Object.values(models).map((model) => model.deleteMany({})));
}

export async function closeTestDatabase() {
  if (mongoose.connection.readyState === 1) await clearTestDatabase();
  await disconnectDatabase();
}

/** Creates a user directly, because the API can never create an admin. */
export async function createUser(role, label = role) {
  const user = await models.User.create({ name: `Test ${label}`, email: `${label}@example.com`, passwordHash: 'unused-in-this-test', role });
  return { user, auth: { Authorization: `Bearer ${createToken(user, testEnv)}` } };
}
