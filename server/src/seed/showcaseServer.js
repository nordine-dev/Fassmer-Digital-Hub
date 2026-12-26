import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from '../app.js';
import { connectDatabase, getDatabaseError } from '../config/database.js';
import { loadEnv } from '../config/env.js';
import { TEST_DATABASE } from './run.js';

// Starts the API on the test database, to look at the demo data without touching the real one.
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.env'), quiet: true });
const env = loadEnv();
if (!(await connectDatabase(env.MONGODB_URI, { dbName: TEST_DATABASE }))) {
  console.error(getDatabaseError() ?? 'MONGODB_URI fehlt in server/.env');
  process.exit(1);
}
createApp(env).listen(env.PORT, (error) => {
  if (error) {
    console.error(`Port ${env.PORT} kann nicht verwendet werden: ${error.message}`);
    process.exit(1);
  }
  console.log(`API mit Demo-Daten (${TEST_DATABASE}) läuft auf http://localhost:${env.PORT}`);
});
