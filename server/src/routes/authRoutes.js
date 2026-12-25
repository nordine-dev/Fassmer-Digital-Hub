import { Router } from 'express';
import { endSessions, login, me, register, savePassword, saveProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { createLoginLimiter, createPasswordLimiter, createRegisterLimiter } from '../middleware/rateLimits.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, passwordSchema, profileSchema, registerSchema } from '../validators/authValidators.js';

export function createAuthRouter(env) {
  const router = Router();
  router.post('/register', createRegisterLimiter(), validate(registerSchema), register(env));
  router.post('/login', createLoginLimiter(), validate(loginSchema), login(env));
  // Accounts with a temporary password can reach only these two.
  const pending = requireAuth(env, { allowTemporaryPassword: true });
  router.get('/me', pending, me);
  router.put('/password', pending, createPasswordLimiter(), validate(passwordSchema), savePassword(env));
  router.put('/me', requireAuth(env), validate(profileSchema), saveProfile);
  router.post('/end-sessions', requireAuth(env), endSessions(env));
  return router;
}
