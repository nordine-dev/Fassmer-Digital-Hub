import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { getDashboard } from '../controllers/dashboardController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { createAiLimiter } from '../middleware/rateLimits.js';
import { createAiService } from '../services/ai/index.js';
import { createAiRouter } from './aiRoutes.js';
import { createAuthRouter } from './authRoutes.js';
import { boatRouter } from './boatRoutes.js';
import { inspectionRouter } from './inspectionRoutes.js';
import { createIssueRouter } from './issueRoutes.js';

export function createRouter(env) {
  const router = Router();
  router.get('/health', getHealth(env));
  router.use('/auth', requireDatabase, createAuthRouter(env));
  router.use('/boats', requireDatabase, requireAuth(env), boatRouter);
  router.use('/inspections', requireDatabase, requireAuth(env), inspectionRouter);
  // One limiter for both routers, so the limit covers all AI requests of a user.
  const ai = createAiService(env.AI_PROVIDER);
  const aiLimiter = createAiLimiter();
  router.use('/ai', requireDatabase, requireAuth(env), createAiRouter(ai, aiLimiter));
  router.use('/issues', requireDatabase, requireAuth(env), createIssueRouter(ai, aiLimiter));
  router.get('/dashboard', requireDatabase, requireAuth(env), getDashboard);
  return router;
}
