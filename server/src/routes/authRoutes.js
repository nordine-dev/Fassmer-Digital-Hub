import { Router } from 'express';
import { login, me, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { createLoginLimiter, createRegisterLimiter } from '../middleware/rateLimits.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';

export function createAuthRouter(env) {
  const router = Router();
  router.post('/register', createRegisterLimiter(), validate(registerSchema), register(env));
  router.post('/login', createLoginLimiter(), validate(loginSchema), login(env));
  router.get('/me', requireAuth(env), me);
  return router;
}
