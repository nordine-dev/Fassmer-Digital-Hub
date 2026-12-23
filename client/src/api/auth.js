import { api } from './client.js';

export const login = async (credentials) => (await api.post('/auth/login', credentials)).data;
export const register = async (details) => (await api.post('/auth/register', details)).data;
export const fetchCurrentUser = async () => (await api.get('/auth/me')).data.user;
