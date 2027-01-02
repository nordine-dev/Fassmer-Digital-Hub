import { api } from './client.js';

export const fetchDashboard = async (signal) => (await api.get('/dashboard', { signal })).data;
export const listInspections = async (params, signal) => (await api.get('/inspections', { params, signal })).data;
export const getInspection = async (id, signal) => (await api.get(`/inspections/${id}`, { signal })).data.inspection;
export const startInspection = async (details) => (await api.post('/inspections', details)).data.inspection;
export const saveInspection = async (id, progress) => (await api.put(`/inspections/${id}`, progress)).data.inspection;
export const completeInspection = async (id) => (await api.post(`/inspections/${id}/complete`)).data.inspection;

/** The PDF report as a Blob. */
export async function downloadReport(id) {
  try {
    return (await api.get(`/inspections/${id}/pdf`, { responseType: 'blob', timeout: 60_000 })).data;
  } catch (error) {
    // With responseType "blob", error messages arrive as a Blob as well.
    if (error.response?.data instanceof Blob) error.response.data = JSON.parse(await error.response.data.text());
    throw error;
  }
}

export const discardInspection = (id) => api.delete(`/inspections/${id}`);
/** Admins only. Also deletes the maintenance issues of the inspection. */
export const deleteCompletedInspection = (id) => api.delete(`/inspections/${id}/completed`);
