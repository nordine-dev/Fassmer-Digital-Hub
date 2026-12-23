import { api } from './client.js';

export const fetchDashboard = async (signal) => (await api.get('/dashboard', { signal })).data;
export const listInspections = async (params, signal) => (await api.get('/inspections', { params, signal })).data;
export const getInspection = async (id, signal) => (await api.get(`/inspections/${id}`, { signal })).data.inspection;
export const startInspection = async (details) => (await api.post('/inspections', details)).data.inspection;
export const saveInspection = async (id, progress) => (await api.put(`/inspections/${id}`, progress)).data.inspection;
export const completeInspection = async (id) => (await api.post(`/inspections/${id}/complete`)).data.inspection;
export const discardInspection = (id) => api.delete(`/inspections/${id}`);
