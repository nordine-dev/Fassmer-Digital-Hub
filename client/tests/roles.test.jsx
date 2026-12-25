import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { page, person, renderApp } from './helpers.jsx';

const fleet = { totals: { boats: 8, completed: 6, inProgress: 1, problems: 5, problemsResolved: 1, neverInspected: 2 }, boatsByStatus: [], problemsByCategory: [], inspectionsByMonth: [], recent: [] };
const DASHBOARDS = {
  admin: { role: 'admin', ...fleet, users: { byRole: [{ name: 'admin', count: 1 }, { name: 'inspector', count: 3 }], inactive: 2 }, unassignedProblems: 4 },
  inspector: { role: 'inspector', ...fleet, mine: { inProgress: 1, completed: 2, problems: 3 } },
  technician: { role: 'technician', issuesByStatus: [{ name: 'Open', count: 7 }], issuesBySeverity: [{ name: 'High', count: 7 }], issues: [] },
};
const MENUS = {
  admin: ['Übersicht', 'Boote', 'Bootsprüfungen', 'Wartungsmängel', 'KI-Assistent', 'Benutzer', 'Einstellungen', 'Systemstatus'],
  inspector: ['Übersicht', 'Boote', 'Bootsprüfungen', 'Wartungsmängel', 'KI-Assistent', 'Einstellungen', 'Systemstatus'],
  technician: ['Übersicht', 'Wartungsmängel', 'Einstellungen', 'Systemstatus'],
};
const OWN_TEXT = { admin: 'Nicht zugewiesene Mängel', inspector: 'Meine Arbeit', technician: 'Offene Aufträge, älteste zuerst' };

describe.each(['admin', 'inspector', 'technician'])('%s', (role) => {
  it('sees the right menu and dashboard', async () => {
    renderApp('/dashboard', { user: person(role), routes: { 'GET /dashboard': DASHBOARDS[role] } });
    expect(await screen.findByText(OWN_TEXT[role])).toBeInTheDocument();
    const menu = within(screen.getByRole('navigation', { name: 'Hauptmenü' })).getAllByRole('link');
    expect(menu.map((link) => link.textContent)).toEqual(MENUS[role]);
    for (const other of Object.keys(OWN_TEXT).filter((name) => name !== role)) expect(screen.queryByText(OWN_TEXT[other])).toBeNull();
    expect(screen.queryAllByRole('link', { name: 'Neue Prüfung' })).toHaveLength(role === 'technician' ? 0 : 1);
  });

  it('is stopped at pages of other roles without asking the API', async () => {
    const forbidden = { admin: [], inspector: ['/users', '/users/new'], technician: ['/users', '/boats', '/inspections/new', '/assistant'] }[role];
    for (const address of forbidden) {
      const { requests } = renderApp(address, { user: person(role) });
      expect((await screen.findAllByText('Keine Berechtigung')).length).toBeGreaterThan(0);
      expect(requests.map((r) => r.key).sort()).toEqual(['GET /auth/me', 'GET /settings/public']);
      document.body.innerHTML = '';
    }
  });

  it('sees only the settings of the role', async () => {
    renderApp('/settings/unternehmen', { user: person(role), routes: { 'GET /settings': { settings: { company: {} } } } });
    const tabs = within(await screen.findByRole('navigation', { name: 'Einstellungen' })).getAllByRole('link');
    expect(tabs).toHaveLength(role === 'admin' ? 7 : 2);
    if (role !== 'admin') expect(await screen.findByRole('form', { name: 'Mein Profil' })).toBeInTheDocument();
  });
});

describe('repairing a problem', () => {
  const issue = { _id: 'i1', status: 'Open', severity: 'High', category: 'Other', description: 'Lampe defekt', createdAt: '2026-12-01T10:00:00Z', boat: { _id: 'b1', name: 'Seeadler' }, reportedBy: { _id: 'inspector-9', name: 'Jemand' }, inspection: 'p1', history: [], aiSuggestion: null };
  const open = (user, assignedTo, routes) => renderApp('/problems/i1', { user, routes: { 'GET /issues/i1': { issue: { ...issue, assignedTo }, aiDisclaimer: '' }, 'GET /users': page('users', [person('technician')]), ...routes } });

  it('lets the assigned technician start, but not assign or open the boat', async () => {
    const { sent } = open(person('technician'), { _id: 'technician-1', name: 'Test technician' }, { 'POST /issues/i1/start': { issue: { ...issue, status: 'In progress' }, aiDisclaimer: '' } });
    await userEvent.type(await screen.findByLabelText('Wartungsvermerk'), 'Lampe bestellt');
    expect(screen.queryByRole('form', { name: 'Zuweisung' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Seeadler' })).toBeNull();
    expect(screen.queryByText('KI-Empfehlung anfordern')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Bearbeitung beginnen' }));
    expect(await screen.findByText('In Bearbeitung')).toBeInTheDocument();
    expect(sent('POST /issues/i1/start')).toEqual({ notes: 'Lampe bestellt' });
  });

  it('shows inspectors problems of others without a form', async () => {
    open(person('inspector'), null);
    expect(await screen.findByText(/kann ihn bearbeiten/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Wartungsvermerk')).toBeNull();
  });

  it('lets admins assign a technician', async () => {
    const { sent } = open(person('admin'), null, { 'PUT /issues/i1/technician': { issue, aiDisclaimer: '' } });
    await userEvent.selectOptions(await screen.findByLabelText('Techniker/-in'), 'technician-1');
    await userEvent.click(screen.getByRole('button', { name: 'Zuweisen' }));
    expect(sent('PUT /issues/i1/technician')).toEqual({ technicianId: 'technician-1' });
  });
});
