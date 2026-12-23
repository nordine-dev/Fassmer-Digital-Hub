import { Router } from 'express';
import { create, get, list, remove, update } from '../controllers/boatController.js';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { boatIdSchema, boatListSchema, boatSchema } from '../validators/boatValidators.js';

// Mounted behind requireAuth, so every route here has a signed-in user.
export const boatRouter = Router();
const withId = validate(boatIdSchema, 'params');

boatRouter.get('/', validate(boatListSchema, 'query'), list);
boatRouter.post('/', validate(boatSchema), create);
boatRouter.get('/:id', withId, get);
boatRouter.put('/:id', withId, validate(boatSchema), update);
boatRouter.delete('/:id', requireRole('admin'), withId, remove);
