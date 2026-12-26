import { api } from './client.js';

export const login = async (credentials) => (await api.post('/auth/login', credentials)).data;
export const register = async (details) => (await api.post('/auth/register', details)).data;
export const requestPasswordReset = async (email) => (await api.post('/auth/forgot-password', { email })).data;
export const resetPassword = async (values) => (await api.post('/auth/reset-password', values)).data;
export const fetchCurrentUser = async () => (await api.get('/auth/me')).data.user;
export const updateProfile = async (values) => (await api.put('/auth/me', values)).data.user;
// Both end every other session and resolve to { user, token } for this one.
export const changePassword = async (values) => (await api.put('/auth/password', values)).data;
export const endOtherSessions = async () => (await api.post('/auth/end-sessions')).data;
