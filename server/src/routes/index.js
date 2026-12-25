import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import { getDashboard } from '../controllers/dashboardController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/requireDatabase.js';
import { createAiLimiter } from '../middleware/rateLimits.js';
import { createAiService } from '../services/ai/index.js';
import { createAiRouter } from './aiRoutes.js';
import { createAuthRouter } from './authRoutes.js';
import { boatRouter } from './boatRoutes.js';
import { inspectionRouter } from './inspectionRoutes.js';
import { createIssueRouter } from './issueRoutes.js';
import { createSettingsRouter } from './settingsRoutes.js';
import { auditRouter, userRouter } from './userRoutes.js';

export function createRouter(env) {
  const router = Router();
  // The access rules of the whole API, in one place. Services narrow them down to single records.
  const signedIn = [requireDatabase, requireAuth(env)];
  const staff = [...signedIn, requireRole('admin', 'inspector')];
  const adminOnly = [...signedIn, requireRole('admin')];
  router.get('/health', getHealth(env));
  router.use('/auth', requireDatabase, createAuthRouter(env));
  router.use('/boats', staff, boatRouter);
  router.use('/inspections', staff, inspectionRouter);
  // One limiter for both routers, so the limit covers all AI requests of a user.
  const ai = createAiService(env.AI_PROVIDER);
  const aiLimiter = createAiLimiter();
  router.use('/ai', staff, createAiRouter(ai, aiLimiter));
  router.use('/issues', signedIn, createIssueRouter(ai, aiLimiter));
  router.get('/dashboard', signedIn, getDashboard);
  router.use('/users', adminOnly, userRouter);
  router.use('/audit', adminOnly, auditRouter);
  router.use('/settings', requireDatabase, createSettingsRouter(env));
  return router;
}
