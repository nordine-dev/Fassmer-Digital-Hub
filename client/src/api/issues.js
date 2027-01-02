import { api } from './client.js';

export const listIssues = async (params, signal) => (await api.get('/issues', { params, signal })).data;
/** Resolves to { issue, aiDisclaimer }, like every action below. */
export const getIssue = async (id, signal) => (await api.get(`/issues/${id}`, { signal })).data;
export const assignTechnician = async (id, technicianId) => (await api.put(`/issues/${id}/technician`, { technicianId })).data;
export const startRepair = async (id, notes) => (await api.post(`/issues/${id}/start`, { notes })).data;
export const addIssueNote = async (id, notes) => (await api.post(`/issues/${id}/notes`, { notes })).data;
export const resolveIssue = async (id, notes) => (await api.post(`/issues/${id}/resolve`, { notes })).data;
export const reopenIssue = async (id, notes) => (await api.post(`/issues/${id}/reopen`, { notes })).data;
/** Admins only. */
export const deleteIssue = (id) => api.delete(`/issues/${id}`);
export const suggestForIssue = async (id) => (await api.post(`/issues/${id}/suggestion`)).data;

export const analyzeProblem = async (description) => (await api.post('/ai/analyze', { description })).data.analysis;
export const summarizeProblems = async (boat) => (await api.get('/ai/summary', { params: { boat } })).data;
