import path from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase, getDatabaseError } from './config/database.js';

const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env');
dotenv.config({ path: envPath, quiet: true });

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const server = createApp(env).listen(env.PORT, (error) => {
  if (error) {
    console.error(`Port ${env.PORT} kann nicht verwendet werden: ${error.message}`);
    process.exit(1);
  }
  console.log(`API läuft auf http://localhost:${env.PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  });
}

// A slow network at startup must not leave the API without a database until someone restarts it.
const RETRY_MS = 5_000;
if (!env.MONGODB_URI) {
  console.warn('Datenbank nicht konfiguriert: MONGODB_URI in server/.env eintragen und den Server neu starten');
} else {
  while (!(await connectDatabase(env.MONGODB_URI))) {
    console.error(`Verbindung zu MongoDB Atlas fehlgeschlagen: ${getDatabaseError()}`);
    console.error(`Neuer Versuch in ${RETRY_MS / 1000} Sekunden`);
    await setTimeout(RETRY_MS);
  }
  console.log('Mit MongoDB Atlas verbunden');
}
