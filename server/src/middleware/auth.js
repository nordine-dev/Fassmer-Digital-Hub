import { User } from '../models/User.js';
import { verifyToken } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';

/** Requires a valid token. The user is reloaded so role changes apply immediately. */
export const requireAuth = (env) => async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const userId = scheme === 'Bearer' && token ? verifyToken(token, env) : null;
  const user = userId && (await User.findById(userId));
  if (!user) throw new AppError(401, 'Bitte melden Sie sich an');
  req.user = user;
  next();
};

/** Must run after requireAuth. */
export const requireRole = (...roles) => (req, _res, next) => {
  next(roles.includes(req.user.role) ? undefined : new AppError(403, 'Ihr Konto hat dafür keine Berechtigung'));
};
