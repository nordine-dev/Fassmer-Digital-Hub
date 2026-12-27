import { api } from './client.js';

export const listBoats = async (params, signal) => (await api.get('/boats', { params, signal })).data;
export const getBoat = async (id, signal) => (await api.get(`/boats/${id}`, { signal })).data.boat;

const photoRequests = new Map();
/** The boat's own photo. Lists show each photo twice (table and card), so running requests are shared. */
export function getBoatPhoto({ _id, photoUpdatedAt }) {
  const key = `${_id} ${photoUpdatedAt}`;
  if (!photoRequests.has(key)) {
    const request = api.get(`/boats/${_id}/photo`, { responseType: 'blob' }).then(({ data }) => data);
    photoRequests.set(key, request.finally(() => photoRequests.delete(key)));
  }
  return photoRequests.get(key);
}

export const createBoat = async (boat) => (await api.post('/boats', boat)).data.boat;
export const updateBoat = async (id, boat) => (await api.put(`/boats/${id}`, boat)).data.boat;
export const assignInspectors = async (id, inspectorIds) => (await api.put(`/boats/${id}/inspectors`, { inspectorIds })).data.boat;
export const deleteBoat = (id) => api.delete(`/boats/${id}`);

/** Every boat, page by page, for selection lists. */
export async function listAllBoats(signal) {
  const first = await listBoats({ limit: 50 }, signal);
  const rest = await Promise.all(
    Array.from({ length: first.pages - 1 }, (_, i) => listBoats({ limit: 50, page: i + 2 }, signal)),
  );
  return [first, ...rest].flatMap((page) => page.boats);
}
