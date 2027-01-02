import { api } from './client.js';

export const listUsers = async (params, signal) => (await api.get('/users', { params, signal })).data;
export const getUser = async (id, signal) => (await api.get(`/users/${id}`, { signal })).data.user;
/** Resolves to { user, temporaryPassword }. The password cannot be read again later. */
export const createUser = async (values) => (await api.post('/users', values)).data;
export const resetPassword = async (id) => (await api.post(`/users/${id}/reset-password`)).data;
export const updateUser = async (id, values) => (await api.put(`/users/${id}`, values)).data.user;
export const changeRole = async (id, role) => (await api.put(`/users/${id}/role`, { role })).data.user;
export const changeStatus = async (id, active) => (await api.put(`/users/${id}/status`, { active })).data.user;
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const listAudit = async (params, signal) => (await api.get('/audit', { params, signal })).data;

/** Every active account with a role, page by page, for selection lists. */
export async function listAssignable(role, signal) {
  const load = (page) => listUsers({ role, active: 'true', limit: 50, page }, signal);
  const first = await load(1);
  const rest = await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => load(i + 2)));
  return [first, ...rest].flatMap((page) => page.users);
}
