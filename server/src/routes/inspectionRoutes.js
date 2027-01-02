import { Router } from 'express';
import { complete, discard, get, list, removeCompleted, report, save, start } from '../controllers/inspectionController.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { inspectionIdSchema, inspectionListSchema, newInspectionSchema, progressSchema } from '../validators/inspectionValidators.js';

// Mounted for admins and inspectors only. Ownership is checked in the service, where the record is loaded.
export const inspectionRouter = Router();
const withId = validate(inspectionIdSchema, 'params');

inspectionRouter.get('/', validate(inspectionListSchema, 'query'), list);
inspectionRouter.post('/', validate(newInspectionSchema), start);
inspectionRouter.get('/:id', withId, get);
inspectionRouter.get('/:id/pdf', withId, report);
inspectionRouter.put('/:id', withId, validate(progressSchema), save);
inspectionRouter.post('/:id/complete', withId, complete);
inspectionRouter.delete('/:id', withId, discard);
// An address of its own, so discarding a draft can never delete one that was completed a moment ago.
inspectionRouter.delete('/:id/completed', requireRole('admin'), withId, removeCompleted);
