import { render } from '@testing-library/react';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { api, tokenStore } from '../src/api/client.js';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SettingsProvider } from '../src/context/SettingsContext.jsx';

export const PUBLIC_SETTINGS = { companyName: '', applicationName: 'Bootsprüfung', supportContact: '', pageSize: 10, language: 'de', registrationOpen: true, logoVersion: null };
export const person = (role, overrides) => ({ _id: `${role}-1`, name: `Test ${role}`, email: `${role}@example.com`, role, active: true, mustChangePassword: false, phone: '', jobTitle: '', createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', lastLoginAt: null, ...overrides });
export const page = (name, rows = []) => ({ [name]: rows, total: rows.length, page: 1, pages: 1 });
/** An error answer of the API. */
export const refuse = (status, message, details) => ({ status, body: { error: { message, details } } });

/**
 * Renders the whole application against a fake API. No request leaves the test.
 * @param {Record<string, any>} routes "METHOD /address" to an answer, or to a function of the request body
 */
export function renderApp(address, { user = null, routes = {}, settings = {} } = {}) {
  const requests = [];
  const answers = { 'GET /auth/me': { user }, 'GET /settings/public': { settings: { ...PUBLIC_SETTINGS, ...settings } }, ...routes };
  if (user) tokenStore.set('test-token');
  api.defaults.adapter = async (config) => {
    const key = `${config.method.toUpperCase()} ${config.url}`;
    const body = config.data ? JSON.parse(config.data) : undefined;
    requests.push({ key, body, params: config.params });
    const found = typeof answers[key] === 'function' ? answers[key](body) : answers[key];
    const { status, body: data } = found === undefined ? refuse(404, `Nicht vorgesehen: ${key}`) : found.status ? found : { status: 200, body: found };
    const response = { status, data, headers: {}, config };
    if (status >= 400) throw new AxiosError('Request failed', 'ERR', config, null, response);
    return response;
  };
  render(
    <MemoryRouter initialEntries={[address]}>
      <SettingsProvider><AuthProvider><App /></AuthProvider></SettingsProvider>
    </MemoryRouter>,
  );
  return { requests, sent: (key) => requests.find((request) => request.key === key)?.body };
}
