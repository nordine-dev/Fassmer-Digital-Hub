import path from 'node:path';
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

if (await connectDatabase(env.MONGODB_URI)) {
  console.log('Mit MongoDB Atlas verbunden');
} else if (!env.MONGODB_URI) {
  console.warn('Datenbank nicht konfiguriert: MONGODB_URI in server/.env eintragen und den Server neu starten');
} else {
  console.error(`Verbindung zu MongoDB Atlas fehlgeschlagen: ${getDatabaseError()}`);
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  });
}
