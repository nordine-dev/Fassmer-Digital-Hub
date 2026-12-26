import { waitUntil } from '@vercel/functions';
import { redact } from '../config/database.js';
import { authenticate, changePassword, endOtherSessions, openSession, registerUser, updateProfile } from '../services/authService.js';
import { requireMail } from '../services/mailService.js';
import { resetWithToken, sendResetLink } from '../services/passwordResetService.js';

export const register = (env) => async (req, res) => {
  const user = await registerUser(req.valid.body);
  res.status(201).json(await openSession(user, env));
};

export const login = (env) => async (req, res) => {
  const user = await authenticate(req.valid.body);
  res.json(await openSession(user, env));
};

/**
 * Answers before the account is looked up, so neither the text nor the response time shows
 * whether it exists. waitUntil keeps the Vercel function alive until the email is sent.
 */
export const forgotPassword = (env) => (req, res) => {
  requireMail(env);
  res.status(202).json({ message: 'Falls ein Konto besteht, wird eine E-Mail verschickt.' });
  waitUntil(
    sendResetLink(req.valid.body.email, env).catch((error) => {
      console.error(`Passwort-E-Mail fehlgeschlagen: ${redact(error.message)}`);
    }),
  );
};

export const resetPassword = async (req, res) => {
  await resetWithToken(req.valid.body);
  res.status(204).end();
};

export const me = (req, res) => res.json({ user: req.user });

export const saveProfile = async (req, res) => res.json({ user: await updateProfile(req.user, req.valid.body) });

// Both end all sessions, so the current one continues with a new token.
export const savePassword = (env) => async (req, res) => res.json(await openSession(await changePassword(req.user, req.valid.body), env));
export const endSessions = (env) => async (req, res) => res.json(await openSession(await endOtherSessions(req.user), env));
