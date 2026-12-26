import { Router } from 'express';
import { endSessions, forgotPassword, login, me, register, resetPassword, savePassword, saveProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { createForgotLimiter, createLoginLimiter, createPasswordLimiter, createRegisterLimiter, createResetLimiter } from '../middleware/rateLimits.js';
import { validate } from '../middleware/validate.js';
import { forgotPasswordSchema, loginSchema, passwordSchema, profileSchema, registerSchema, resetPasswordSchema } from '../validators/authValidators.js';

export function createAuthRouter(env) {
  const router = Router();
  router.post('/register', createRegisterLimiter(), validate(registerSchema), register(env));
  router.post('/login', createLoginLimiter(), validate(loginSchema), login(env));
  router.post('/forgot-password', createForgotLimiter(), validate(forgotPasswordSchema), forgotPassword(env));
  router.post('/reset-password', createResetLimiter(), validate(resetPasswordSchema), resetPassword);
  // Accounts with a temporary password can reach only these two.
  const pending = requireAuth(env, { allowTemporaryPassword: true });
  router.get('/me', pending, me);
  router.put('/password', pending, createPasswordLimiter(), validate(passwordSchema), savePassword(env));
  router.put('/me', requireAuth(env), validate(profileSchema), saveProfile);
  router.post('/end-sessions', requireAuth(env), endSessions(env));
  return router;
}
