import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const limiter = (options) =>
  rateLimit({
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, 'Zu viele Versuche. Bitte versuchen Sie es später erneut.')),
    ...options,
  });

// Factories, so each app instance (and each test) has its own counters.
export const createLoginLimiter = () => limiter({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true });
/** Must run after requireAuth: counts per user, not per address. */
export const createAiLimiter = () => limiter({ windowMs: 60_000, limit: 20, keyGenerator: (req) => req.user.id });
/** Must run after requireAuth. Stops guessing the current password from an open session. */
export const createPasswordLimiter = () => limiter({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, keyGenerator: (req) => req.user.id });
export const createForgotLimiter = () => limiter({ windowMs: 60 * 60_000, limit: 10 });
export const createResetLimiter = () => limiter({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true });
export const createRegisterLimiter = () => limiter({ windowMs: 60 * 60_000, limit: 20 });
