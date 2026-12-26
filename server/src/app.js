import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createRouter } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

/** Builds the app without opening a port, so tests can use it directly. */
export function createApp(env) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '500kb' }));
  // Answers hold personal data, so no browser or proxy may keep them. The logo route sets its own value.
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', createRouter(env));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
