import axios from 'axios';

const TOKEN_KEY = 'boat-inspection-token';

// localStorage is acceptable for this prototype. Production should prefer httpOnly cookies.
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Calls the handler when a signed-in request is refused, for example after the token expires. */
export function onSessionExpired(handler) {
  const id = api.interceptors.response.use(undefined, (error) => {
    // A late answer to a replaced token must not end the current session.
    const current = `Bearer ${tokenStore.get()}`;
    if (error.response?.status === 401 && error.config?.headers?.Authorization === current) handler();
    return Promise.reject(error);
  });
  return () => api.interceptors.response.eject(id);
}
