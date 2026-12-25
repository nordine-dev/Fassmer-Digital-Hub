import { authenticate, changePassword, endOtherSessions, openSession, registerUser, updateProfile } from '../services/authService.js';

export const register = (env) => async (req, res) => {
  const user = await registerUser(req.valid.body);
  res.status(201).json(await openSession(user, env));
};

export const login = (env) => async (req, res) => {
  const user = await authenticate(req.valid.body);
  res.json(await openSession(user, env));
};

export const me = (req, res) => res.json({ user: req.user });

export const saveProfile = async (req, res) => res.json({ user: await updateProfile(req.user, req.valid.body) });

// Both end all sessions, so the current one continues with a new token.
export const savePassword = (env) => async (req, res) => res.json(await openSession(await changePassword(req.user, req.valid.body), env));
export const endSessions = (env) => async (req, res) => res.json(await openSession(await endOtherSessions(req.user), env));
