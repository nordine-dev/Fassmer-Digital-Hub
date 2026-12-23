import { Router } from 'express';
import { get, list, reopen, resolve, suggest } from '../controllers/issueController.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { issueIdSchema, issueListSchema, issueNotesSchema } from '../validators/issueValidators.js';

/** Mounted behind requireAuth. Ownership is checked in the service, where the record is loaded. */
export function createIssueRouter(ai, aiLimiter) {
  const router = Router();
  const withId = validate(issueIdSchema, 'params');
  router.get('/', validate(issueListSchema, 'query'), list);
  router.get('/:id', withId, get);
  router.post('/:id/resolve', withId, validate(issueNotesSchema), resolve);
  router.post('/:id/reopen', requireRole('admin'), withId, validate(issueNotesSchema), reopen);
  router.post('/:id/suggestion', aiLimiter, withId, suggest(ai));
  return router;
}
