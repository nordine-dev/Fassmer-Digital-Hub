import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const BCRYPT_COST = 12;
const ALGORITHM = 'HS256';

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);

// Compared when an email is unknown, so response time does not reveal which emails exist.
const placeholderHash = hashPassword('placeholder-not-a-real-password');

export const createToken = (user, env) =>
  jwt.sign({}, env.JWT_SECRET, { subject: user.id, expiresIn: env.JWT_EXPIRES_IN, algorithm: ALGORITHM });

/** Returns the user id, or null if the token is invalid or expired. */
export function verifyToken(token, env) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] }).sub ?? null;
  } catch {
    return null;
  }
}

/** Public registration. The role is fixed here and never taken from the request. */
export async function registerUser({ name, email, password }) {
  if (await User.exists({ email })) {
    const message = 'Für diese E-Mail-Adresse besteht bereits ein Konto';
    throw new AppError(409, message, [{ field: 'email', message }]);
  }
  return User.create({ name, email, passwordHash: await hashPassword(password), role: 'inspector' });
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? (await placeholderHash));
  if (!user || !matches) throw new AppError(401, 'E-Mail-Adresse oder Passwort ist falsch');
  return user;
}
