import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { listAudit } from '../services/auditService.js';
import * as users from '../services/userService.js';
import { auditListSchema, newUserSchema, roleSchema, statusSchema, userIdSchema, userListSchema, userSchema } from '../validators/userValidators.js';

// Both routers are mounted behind requireAuth and requireRole('admin').
export const userRouter = Router();
export const auditRouter = Router();
const withId = validate(userIdSchema, 'params');

/** Temporary passwords must not end up in any cache. */
const sendSecret = (res, status, body) => res.status(status).set('Cache-Control', 'no-store').json(body);

userRouter.get('/', validate(userListSchema, 'query'), async (req, res) => res.json(await users.listUsers(req.valid.query)));
userRouter.post('/', validate(newUserSchema), async (req, res) => sendSecret(res, 201, await users.createUser(req.valid.body, req.user)));
userRouter.get('/:id', withId, async (req, res) => res.json({ user: await users.getUser(req.valid.params.id) }));
userRouter.put('/:id', withId, validate(userSchema), async (req, res) => res.json({ user: await users.updateUser(req.valid.params.id, req.valid.body, req.user) }));
userRouter.put('/:id/role', withId, validate(roleSchema), async (req, res) => res.json({ user: await users.changeRole(req.valid.params.id, req.valid.body.role, req.user) }));
userRouter.put('/:id/status', withId, validate(statusSchema), async (req, res) => res.json({ user: await users.changeStatus(req.valid.params.id, req.valid.body.active, req.user) }));
userRouter.post('/:id/reset-password', withId, async (req, res) => sendSecret(res, 200, await users.resetPassword(req.valid.params.id, req.user)));
userRouter.delete('/:id', withId, async (req, res) => {
  await users.deleteUser(req.valid.params.id, req.user);
  res.status(204).end();
});

auditRouter.get('/', validate(auditListSchema, 'query'), async (req, res) => res.json(await listAudit(req.valid.query)));
