import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { page, person, refuse, renderApp } from './helpers.jsx';

const admin = person('admin');
const other = person('inspector');
const click = (name) => userEvent.click(screen.getByRole('button', { name }));

describe('user management', () => {
  it('lists users in German and passes on filters', async () => {
    const { requests } = renderApp('/users', { user: admin, settings: { pageSize: 25 }, routes: { 'GET /users': page('users', [other, person('technician', { active: false })]) } });
    expect(await screen.findAllByText('Deaktiviert')).not.toHaveLength(0);
    await userEvent.selectOptions(screen.getByLabelText('Rolle'), 'technician');
    await userEvent.type(screen.getByLabelText('Benutzer suchen'), 'abc');
    await waitFor(() => expect(requests.at(-1).params).toEqual({ limit: 25, role: 'technician', search: 'abc' }));
  });

  it('creates a user and shows the temporary password once', async () => {
    const { sent } = renderApp('/users/new', { user: admin, routes: { 'POST /users': { user: other, temporaryPassword: 'geheim-123456' } } });
    await screen.findByLabelText('Name');
    await click('Benutzer anlegen');
    expect(screen.getByText('Geben Sie einen Namen ein')).toBeInTheDocument();
    expect(screen.getByText('Wählen Sie eine Rolle')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Name'), 'Neue Person');
    await userEvent.type(screen.getByLabelText('E-Mail-Adresse'), 'neu@example.com');
    await userEvent.selectOptions(screen.getByLabelText('Rolle'), 'inspector');
    await click('Benutzer anlegen');
    expect(await screen.findByText('geheim-123456')).toBeInTheDocument();
    expect(sent('POST /users')).toEqual({ name: 'Neue Person', email: 'neu@example.com', jobTitle: '', phone: '', role: 'inspector' });
    await click('Weiteren Benutzer anlegen');
    expect(screen.queryByText('geheim-123456')).toBeNull();
  });

  it('asks before deactivating and shows server errors', async () => {
    let calls = 0;
    renderApp('/users/inspector-1', {
      user: admin,
      routes: { 'GET /users/inspector-1': { user: other }, 'GET /audit': page('entries'), 'PUT /users/inspector-1/status': () => (++calls === 1 ? refuse(409, 'Bitte erneut versuchen') : { user: { ...other, active: false } }) },
    });
    await screen.findByRole('heading', { name: 'Test inspector' });
    await click('Konto deaktivieren');
    expect(calls).toBe(0);
    const dialog = screen.getByRole('dialog', { name: 'Konto deaktivieren?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deaktivieren' }));
    expect(await within(dialog).findByText('Bitte erneut versuchen')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Deaktivieren' }));
    expect(await screen.findByText('Deaktiviert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Konto aktivieren' })).toBeInTheDocument();
  });

  it('asks before deleting, shows a refusal and returns to the list', async () => {
    let calls = 0;
    renderApp('/users/inspector-1', {
      user: admin,
      routes: { 'GET /users/inspector-1': { user: other }, 'GET /users': page('users'), 'GET /audit': page('entries'), 'DELETE /users/inspector-1': () => (++calls === 1 ? refuse(409, 'Deaktivieren Sie das Konto stattdessen.') : { status: 204 }) },
    });
    await screen.findByRole('heading', { name: 'Test inspector' });
    await click('Konto löschen');
    expect(calls).toBe(0);
    const dialog = screen.getByRole('dialog', { name: 'Konto löschen?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Endgültig löschen' }));
    expect(await within(dialog).findByText('Deaktivieren Sie das Konto stattdessen.')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Endgültig löschen' }));
    expect(await screen.findByRole('heading', { name: 'Benutzerverwaltung' })).toBeInTheDocument();
    expect(calls).toBe(2);
  });

  it('offers no role or status change for the own account', async () => {
    renderApp('/users/admin-1', { user: admin, routes: { 'GET /users/admin-1': { user: admin }, 'GET /audit': page('entries') } });
    expect(await screen.findByText(/Dies ist Ihr eigenes Konto/)).toBeInTheDocument();
    for (const name of ['Rolle ändern', 'Konto deaktivieren', 'Konto löschen', 'Passwort zurücksetzen']) expect(screen.queryByRole('button', { name })).toBeNull();
  });
});

describe('settings', () => {
  const settings = { company: { name: '', street: '', postalCode: '', city: '', country: '', phone: '', email: '', website: '' }, report: { title: 'Prüfbericht', footer: '', showLogo: true, showNotes: true, showSignature: true }, security: { registrationOpen: true, sessionHours: null } };
  const open = (section, routes) => renderApp(`/settings/${section}`, { user: admin, routes: { 'GET /settings': { settings }, ...routes } });

  it('save company details and show field errors of the server', async () => {
    let answer = refuse(400, 'Bitte prüfen Sie Ihre Eingaben', [{ field: 'city', message: 'Ort ungültig' }]);
    const { requests } = open('unternehmen', { 'PUT /settings/company': () => answer });
    await userEvent.type(await screen.findByLabelText('Firmenname'), 'Testwerft');
    await userEvent.type(screen.getByLabelText('Website'), 'keine adresse');
    await click('Speichern');
    expect(screen.getByText(/mit https:\/\/ beginnt/)).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Website'));
    await click('Speichern');
    expect(await screen.findByText('Ort ungültig')).toBeInTheDocument();
    answer = { settings };
    await click('Speichern');
    expect(await screen.findByText('Gespeichert')).toBeInTheDocument();
    expect(requests.findLast((r) => r.key === 'PUT /settings/company').body.name).toBe('Testwerft');
  });

  it('send checkboxes and numbers in the right form', async () => {
    const { sent } = open('zugang', { 'PUT /settings/security': { settings } });
    await userEvent.click(await screen.findByLabelText('Registrierung für alle geöffnet'));
    await userEvent.type(screen.getByLabelText('Sitzungsdauer in Stunden'), '8');
    await click('Speichern');
    await screen.findByText('Gespeichert');
    expect(sent('PUT /settings/security')).toEqual({ registrationOpen: false, sessionHours: 8 });
  });

  it('refuse other files as logo before uploading', async () => {
    const { requests } = open('unternehmen');
    const input = await screen.findByLabelText('Logodatei');
    await userEvent.upload(input, new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }), { applyAccept: false });
    expect(await screen.findByText('Verwenden Sie eine PNG- oder JPEG-Datei')).toBeInTheDocument();
    expect(requests.some((r) => r.key === 'PUT /settings/logo')).toBe(false);
  });
});

describe('access to the application', () => {
  it('requires a new password before anything else', async () => {
    const user = person('inspector', { mustChangePassword: true });
    const { sent } = renderApp('/boats', { user, routes: { 'PUT /auth/password': { user: { ...user, mustChangePassword: false }, token: 'new-token' }, 'GET /boats': page('boats') } });
    await userEvent.type(await screen.findByLabelText('Temporäres Passwort'), 'altes-passwort');
    expect(screen.queryByRole('navigation')).toBeNull();
    await userEvent.type(screen.getByLabelText('Neues Passwort'), 'neues-passwort-1');
    await userEvent.type(screen.getByLabelText('Neues Passwort bestätigen'), 'neues-passwort-2');
    await click('Passwort ändern');
    expect(screen.getByText('Die Passwörter stimmen nicht überein')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Neues Passwort bestätigen'), '{Backspace}1');
    await click('Passwort ändern');
    expect(await screen.findByRole('heading', { name: 'Boote' })).toBeInTheDocument();
    expect(sent('PUT /auth/password')).toEqual({ currentPassword: 'altes-passwort', newPassword: 'neues-passwort-1' });
    expect(localStorage.getItem('boat-inspection-token')).toBe('new-token');
  });

  it('hides registration while it is closed', async () => {
    renderApp('/register', { settings: { registrationOpen: false, applicationName: 'Werft-App' } });
    expect(await screen.findByText('Registrierung geschlossen')).toBeInTheDocument();
    expect(screen.queryByLabelText('Passwort')).toBeNull();
    await waitFor(() => expect(document.title).toBe('Werft-App'));
  });

  it('sends guests to the sign-in page', async () => {
    renderApp('/users');
    expect(await screen.findByRole('heading', { name: 'Anmelden' })).toBeInTheDocument();
  });
});
