import { Router } from 'express';
import { assign, begin, get, list, note, remove, reopen, resolve, suggest } from '../controllers/issueController.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { issueAssignmentSchema, issueIdSchema, issueListSchema, issueNotesSchema } from '../validators/issueValidators.js';

/** Mounted for every role. Which problems a user may see or change is checked in the service.
 * Ownership is checked in the service, where the record is loaded. */
export function createIssueRouter(ai, aiLimiter) {
  const router = Router();
  const withId = validate(issueIdSchema, 'params');
  router.get('/', validate(issueListSchema, 'query'), list);
  router.get('/:id', withId, get);
  router.put('/:id/technician', requireRole('admin'), withId, validate(issueAssignmentSchema), assign);
  router.post('/:id/start', withId, validate(issueNotesSchema), begin);
  router.post('/:id/notes', withId, validate(issueNotesSchema), note);
  router.post('/:id/resolve', withId, validate(issueNotesSchema), resolve);
  router.post('/:id/reopen', requireRole('admin'), withId, validate(issueNotesSchema), reopen);
  router.delete('/:id', requireRole('admin'), withId, remove);
  router.post('/:id/suggestion', requireRole('admin', 'inspector'), aiLimiter, withId, suggest(ai));
  return router;
}
