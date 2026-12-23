import { Router } from 'express';
import { complete, discard, get, list, save, start } from '../controllers/inspectionController.js';
import { validate } from '../middleware/validate.js';
import { inspectionIdSchema, inspectionListSchema, newInspectionSchema, progressSchema } from '../validators/inspectionValidators.js';

// Mounted behind requireAuth. Ownership is checked in the service, where the record is loaded.
export const inspectionRouter = Router();
const withId = validate(inspectionIdSchema, 'params');

inspectionRouter.get('/', validate(inspectionListSchema, 'query'), list);
inspectionRouter.post('/', validate(newInspectionSchema), start);
inspectionRouter.get('/:id', withId, get);
inspectionRouter.put('/:id', withId, validate(progressSchema), save);
inspectionRouter.post('/:id/complete', withId, complete);
inspectionRouter.delete('/:id', withId, discard);
