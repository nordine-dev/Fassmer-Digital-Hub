import { api } from './client.js';

/** The API answers 503 with a full status body while the database is unavailable. */
export async function fetchHealth(signal) {
  const { data } = await api.get('/health', {
    signal,
    validateStatus: (status) => status === 200 || status === 503,
  });
  if (!data?.api) throw new Error('Unerwartete Antwort der API');
  return data;
}
