import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { page, person, renderApp } from './helpers.jsx';

const technicianStart = { role: 'technician', issuesByStatus: [], issuesBySeverity: [], issues: [] };

it('takes the next user to the dashboard after a sign-out, not to the previous page', async () => {
  renderApp('/users', { user: person('admin'), routes: { 'GET /users': page('users'), 'POST /auth/login': { user: person('technician'), token: 't' }, 'GET /dashboard': technicianStart } });
  await userEvent.click(await screen.findByRole('button', { name: 'Abmelden' }));
  await userEvent.type(await screen.findByLabelText('E-Mail-Adresse'), 'technician@example.com');
  await userEvent.type(screen.getByLabelText('Passwort'), 'geheim');
  await userEvent.click(screen.getByRole('button', { name: 'Anmelden' }));
  expect(await screen.findByText('Offene Aufträge, älteste zuerst')).toBeInTheDocument();
  expect(screen.queryByText('Keine Berechtigung')).toBeNull();
});

it('still returns guests to the page they wanted', async () => {
  renderApp('/users', { routes: { 'GET /users': page('users'), 'POST /auth/login': { user: person('admin'), token: 't' } } });
  await userEvent.type(await screen.findByLabelText('E-Mail-Adresse'), 'admin@example.com');
  await userEvent.type(screen.getByLabelText('Passwort'), 'geheim');
  await userEvent.click(screen.getByRole('button', { name: 'Anmelden' }));
  expect(await screen.findByRole('heading', { name: 'Benutzerverwaltung' })).toBeInTheDocument();
});

it('keeps the cursor in place while searching, and follows a reset', async () => {
  const { requests } = renderApp('/boats?search=alba', { user: person('inspector'), routes: { 'GET /boats': page('boats') } });
  const box = await screen.findByLabelText('Boote suchen');
  expect(box).toHaveValue('alba');
  await userEvent.type(box, 'XYZ', { initialSelectionStart: 2, initialSelectionEnd: 2 });
  expect(box).toHaveValue('alXYZba');
  await waitFor(() => expect(requests.at(-1).params.search).toBe('alXYZba'));
  await userEvent.click(await screen.findByRole('button', { name: 'Alle Boote anzeigen' }));
  await waitFor(() => expect(box).toHaveValue(''));
});

const health = { 'GET /health': { api: 'ok', database: 'connected', ai: { mode: 'demo' } } };

it('shows the system status in the settings, also for the old address', async () => {
  renderApp('/status', { user: person('technician'), routes: health });
  expect(await screen.findByRole('heading', { name: 'Einstellungen' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Systemstatus' })).toHaveAttribute('aria-current', 'page');
  expect(await screen.findByText('MongoDB Atlas antwortet.')).toBeInTheDocument();
});

it('shows the system status to guests without signing in', async () => {
  renderApp('/status', { routes: health });
  expect(await screen.findByRole('heading', { name: 'Systemstatus' })).toBeInTheDocument();
  expect(await screen.findByText('MongoDB Atlas antwortet.')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Einstellungen' })).toBeNull();
});
