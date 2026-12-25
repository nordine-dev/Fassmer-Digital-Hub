import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase, getDatabaseError, redact } from '../config/database.js';
import { loadEnv } from '../config/env.js';
import mongoose from '../config/mongoose.js';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.env'), quiet: true });

const NAMES = { users: 'Benutzer', boats: 'Boote', inspections: 'Prüfungen', issues: 'Mängel' };

/** Connects, runs one seeding task and reports what it added. */
export async function runSeed(task) {
  try {
    const env = loadEnv();
    if (!env.MONGODB_URI) throw new Error('Tragen Sie zuerst MONGODB_URI in server/.env ein');
    if (!(await connectDatabase(env.MONGODB_URI))) throw new Error(getDatabaseError());
    const added = Object.entries(await task(env)).map(([name, count]) => `${count} ${NAMES[name]}`);
    console.log(`Beispieldaten in ${mongoose.connection.db.databaseName} angelegt: ${added.join(', ')}`);
  } catch (error) {
    console.error(`Anlegen der Beispieldaten abgebrochen. ${redact(error.message)}`);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}
