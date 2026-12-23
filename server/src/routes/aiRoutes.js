import { Router } from 'express';
import { analyze, summary } from '../controllers/aiController.js';
import { validate } from '../middleware/validate.js';
import { analyzeSchema, summaryQuerySchema } from '../validators/issueValidators.js';

export function createAiRouter(ai, aiLimiter) {
  const router = Router();
  router.post('/analyze', aiLimiter, validate(analyzeSchema), analyze(ai));
  router.get('/summary', aiLimiter, validate(summaryQuerySchema, 'query'), summary(ai));
  return router;
}
