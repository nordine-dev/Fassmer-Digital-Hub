import crypto from 'node:crypto';
import mongoose from '../config/mongoose.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { recordAudit } from './auditService.js';
import { hashPassword } from './authService.js';
import { sendMail } from './mailService.js';
import { getSettings } from './settingsService.js';

const VALID_MINUTES = 60;
// Per account and stored in the database, so nobody can flood a mailbox.
const COOLDOWN_MINUTES = 2;
const minutesFromNow = (minutes) => new Date(Date.now() + minutes * 60_000);

/**
 * Only this hash is stored. It includes the email and token version, so a link stops working
 * when the password, status or email changes, or when the user ends all sessions.
 */
const hashToken = (secret, user) =>
  crypto.createHash('sha256').update(JSON.stringify([secret, user.email, user.tokenVersion ?? 0])).digest('hex');

/** Emails a link if an active account exists. The caller must not reveal whether one does. */
export async function sendResetLink(email, env) {
  const user = await User.findOne({ email, active: { $ne: false } });
  if (!user) return;
  const secret = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(secret, user);
  const claimed = await User.findOneAndUpdate(
    { _id: user._id, 'passwordReset.expiresAt': { $not: { $gt: minutesFromNow(VALID_MINUTES - COOLDOWN_MINUTES) } } },
    { $set: { passwordReset: { tokenHash, expiresAt: minutesFromNow(VALID_MINUTES) } } },
    { timestamps: false },
  );
  if (!claimed) return;

  try {
    const { general } = await getSettings();
    // The part after # is never sent to a server, so the token stays out of access logs.
    const link = `${new URL(env.CLIENT_ORIGIN).origin}/reset-password#${user.id}.${secret}`;
    // No user name here: anyone can register a foreign address with a text of their choice as name.
    await sendMail(env, {
      to: user.email,
      subject: `${general.applicationName}: Passwort zurücksetzen`,
      text: `Guten Tag,\n\nfür Ihr Konto wurde ein neues Passwort angefordert. Über diesen Link legen Sie es fest:\n\n${link}\n\nDer Link gilt ${VALID_MINUTES} Minuten und nur einmal.\n\nFalls Sie das nicht angefordert haben, ignorieren Sie diese E-Mail. Ihr Passwort bleibt unverändert.`,
    });
  } catch (error) {
    // Without this, the cooldown would block the next attempt although nothing was sent.
    await User.updateOne({ _id: user._id, 'passwordReset.tokenHash': tokenHash }, { $unset: { passwordReset: 1 } }, { timestamps: false });
    throw error;
  }
}

/** Sets the new password, uses up the link and ends every session. */
export async function resetWithToken({ token, newPassword }) {
  const invalid = () => new AppError(400, 'Der Link ist ungültig oder abgelaufen. Fordern Sie einen neuen an.');
  const [id, secret] = token.split('.');
  const user = await User.findById(id);
  if (!user) throw invalid();
  const filter = {
    _id: user._id,
    email: user.email,
    active: { $ne: false },
    tokenVersion: user.tokenVersion || { $in: [0, null] },
    'passwordReset.tokenHash': hashToken(secret, user),
    'passwordReset.expiresAt': { $gt: new Date() },
  };
  // Checked before the slow password hash, and again by the update itself.
  if (!(await User.exists(filter))) throw invalid();
  const passwordHash = await hashPassword(newPassword);
  await mongoose.connection.transaction(async (session) => {
    const updated = await User.findOneAndUpdate(
      filter,
      { $set: { passwordHash, mustChangePassword: false }, $unset: { passwordReset: 1 }, $inc: { tokenVersion: 1 } },
      { returnDocument: 'after', session },
    );
    if (!updated) throw invalid();
    await recordAudit({ action: 'user.passwordRecovered', actor: updated, target: updated }, session);
  });
}
