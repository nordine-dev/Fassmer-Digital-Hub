import { Router } from 'express';
import { assign, create, get, list, photo, remove, update } from '../controllers/boatController.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { boatAssignmentSchema, boatIdSchema, boatListSchema, boatSchema } from '../validators/boatValidators.js';

// Mounted for admins and inspectors only.
export const boatRouter = Router();
const withId = validate(boatIdSchema, 'params');

boatRouter.get('/', validate(boatListSchema, 'query'), list);
boatRouter.post('/', validate(boatSchema), create);
boatRouter.get('/:id', withId, get);
boatRouter.get('/:id/photo', withId, photo);
boatRouter.put('/:id', withId, validate(boatSchema), update);
boatRouter.put('/:id/inspectors', requireRole('admin'), withId, validate(boatAssignmentSchema), assign);
boatRouter.delete('/:id', requireRole('admin'), withId, remove);
