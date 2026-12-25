import { User } from '../models/User.js';
import { verifyToken } from '../services/authService.js';
import { AppError } from '../utils/AppError.js';

/**
 * Requires a valid token of an active account. The user is reloaded, so role changes,
 * deactivation and password resets apply immediately.
 * @param {{ allowTemporaryPassword?: boolean }} options lets accounts with a temporary password through
 */
export const requireAuth = (env, { allowTemporaryPassword = false } = {}) => async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const claims = scheme === 'Bearer' && token ? verifyToken(token, env) : null;
  const user = claims && (await User.findById(claims.userId));
  if (!user?.active || user.tokenVersion !== claims.version) throw new AppError(401, 'Bitte melden Sie sich an');
  if (user.mustChangePassword && !allowTemporaryPassword) throw new AppError(403, 'Bitte ändern Sie zuerst Ihr temporäres Passwort');
  req.user = user;
  next();
};

/** Must run after requireAuth. */
export const requireRole = (...roles) => (req, _res, next) => {
  next(roles.includes(req.user.role) ? undefined : new AppError(403, 'Ihr Konto hat dafür keine Berechtigung'));
};
