import { createApp } from '../src/app.js';
import { connectDatabase, getDatabaseError } from '../src/config/database.js';
import { loadEnv } from '../src/config/env.js';
import mongoose from '../src/config/mongoose.js';

// Entry point for Vercel. Locally, src/index.js opens a port instead.

let env;
let app;
try {
  env = loadEnv();
  app = createApp(env);
  // Vercel's proxy sets X-Forwarded-For; without this all visitors would share one login limit.
  app.set('trust proxy', 1);
} catch (error) {
  // Exiting here would only show FUNCTION_INVOCATION_FAILED. The message names variables, never values.
  console.error(error.message);
}

// Shared by simultaneous requests; a warm instance keeps its connection.
let connecting = null;
async function ensureDatabase() {
  if (!env.MONGODB_URI || mongoose.connection.readyState === 1) return;
  connecting ??= connectDatabase(env.MONGODB_URI).finally(() => {
    connecting = null;
  });
  if (!(await connecting)) console.error(`Verbindung zu MongoDB Atlas fehlgeschlagen: ${getDatabaseError()}`);
}

export default async function handler(req, res) {
  if (!app) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: { message: 'Der Server ist nicht richtig konfiguriert. Details stehen in den Vercel-Logs.' } }));
    return;
  }
  await ensureDatabase();
  app(req, res);
}
