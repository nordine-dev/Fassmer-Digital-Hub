import { authenticate, createToken, registerUser } from '../services/authService.js';

export const register = (env) => async (req, res) => {
  const user = await registerUser(req.valid.body);
  res.status(201).json({ user, token: createToken(user, env) });
};

export const login = (env) => async (req, res) => {
  const user = await authenticate(req.valid.body);
  res.json({ user, token: createToken(user, env) });
};

export const me = (req, res) => res.json({ user: req.user });
