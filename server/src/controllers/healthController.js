import { getDatabaseStatus } from '../config/database.js';
import { aiMode } from '../services/ai/index.js';

/** Reports real service state. Responds 503 until the database is reachable. */
export const getHealth = (env) => async (_req, res) => {
  const database = await getDatabaseStatus();
  const healthy = database === 'connected';
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    api: 'running',
    database,
    ai: { mode: aiMode(env) },
  });
};
