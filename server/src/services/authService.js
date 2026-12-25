import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from '../config/mongoose.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { diff, recordAudit } from './auditService.js';
import { getSettings } from './settingsService.js';

const BCRYPT_COST = 12;
const ALGORITHM = 'HS256';

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);

// Compared when an email is unknown, so response time does not reveal which emails exist.
const placeholderHash = hashPassword('placeholder-not-a-real-password');

/** The session length comes from the settings if given there, otherwise from server/.env. */
export const createToken = (user, env, sessionHours) =>
  jwt.sign({ v: user.tokenVersion ?? 0 }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: sessionHours ? sessionHours * 3600 : env.JWT_EXPIRES_IN,
    algorithm: ALGORITHM,
  });

/** Signs a token with the session length from the settings. */
export async function openSession(user, env) {
  const { security } = await getSettings();
  return { user, token: createToken(user, env, security.sessionHours) };
}

/** Returns the user id and token version, or null if the token is invalid or expired. */
export function verifyToken(token, env) {
  try {
    const { sub, v = 0 } = jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] });
    return sub ? { userId: sub, version: v } : null;
  } catch {
    return null;
  }
}

/** Public registration. The role is fixed here and never taken from the request. */
export async function registerUser({ name, email, password }) {
  const { security } = await getSettings();
  if (!security.registrationOpen) throw new AppError(403, 'Die Registrierung ist geschlossen. Wenden Sie sich an die Administration.');
  if (await User.exists({ email })) {
    const message = 'Für diese E-Mail-Adresse besteht bereits ein Konto';
    throw new AppError(409, message, [{ field: 'email', message }]);
  }
  const passwordHash = await hashPassword(password);
  let user;
  await mongoose.connection.transaction(async (session) => {
    [user] = await User.create([{ name, email, passwordHash, role: 'inspector' }], { session });
    await recordAudit({ action: 'user.registered', actor: user, target: user }, session);
  });
  return user;
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? (await placeholderHash));
  if (!user || !matches) throw new AppError(401, 'E-Mail-Adresse oder Passwort ist falsch');
  // Said only after the correct password, so it does not reveal which accounts exist.
  if (!user.active) throw new AppError(403, 'Ihr Konto ist deaktiviert. Wenden Sie sich an die Administration.');
  user.lastLoginAt = new Date();
  await User.updateOne({ _id: user._id }, { lastLoginAt: user.lastLoginAt }, { timestamps: false });
  return user;
}

/** Changes the user's own contact details. Email, role and status are left to admins. */
export async function updateProfile(user, { name, phone, jobTitle }) {
  const changes = diff(user, { name, phone, jobTitle });
  if (changes.length === 0) return user;
  let updated;
  await mongoose.connection.transaction(async (session) => {
    updated = await User.findOneAndUpdate({ _id: user._id }, { name, phone, jobTitle }, { returnDocument: 'after', session });
    await recordAudit({ action: 'user.updated', actor: user, target: updated, changes }, session);
  });
  return updated;
}

/** Sets a new password and ends every other session. */
export async function changePassword(user, { currentPassword, newPassword }) {
  const { passwordHash } = await User.findById(user._id).select('+passwordHash');
  const invalid = (field, message) => new AppError(400, 'Bitte prüfen Sie Ihre Eingaben', [{ field, message }]);
  if (!(await bcrypt.compare(currentPassword, passwordHash))) throw invalid('currentPassword', 'Das aktuelle Passwort ist falsch');
  if (await bcrypt.compare(newPassword, passwordHash)) throw invalid('newPassword', 'Wählen Sie ein anderes Passwort als bisher');
  const nextHash = await hashPassword(newPassword);
  return updateSessions(user, 'user.passwordChanged', { passwordHash: nextHash, mustChangePassword: false }, { passwordHash });
}

/** Ends every session of the user. The caller issues a new token for the current one. */
export const endOtherSessions = (user) => updateSessions(user, 'user.sessionsEnded');

// The filter makes the change fail if the password was reset in the meantime.
async function updateSessions(user, action, values = {}, filter = {}) {
  let updated;
  await mongoose.connection.transaction(async (session) => {
    updated = await User.findOneAndUpdate({ _id: user._id, ...filter }, { $set: values, $inc: { tokenVersion: 1 } }, { returnDocument: 'after', session });
    if (!updated) throw new AppError(409, 'Ihr Konto wurde zwischenzeitlich geändert. Melden Sie sich neu an.');
    await recordAudit({ action, actor: user, target: user }, session);
  });
  return updated;
}
