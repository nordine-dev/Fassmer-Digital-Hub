import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { page, person, refuse, renderApp } from './helpers.jsx';

const inspection = {
  _id: 'p1', boat: 'b1', boatSnapshot: { name: 'Seeadler', identificationNumber: 'T-1', type: 'Tender', manufacturer: 'Test', yearOfManufacture: 2020 },
  inspector: 'inspector-1', inspectorName: 'Test inspector', inspectionDate: '2026-12-01T00:00:00Z', completedAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z',
  status: 'Completed', outcome: 'Problems reported', counts: { ok: 0, problem: 1, notChecked: 0 }, generalNotes: '',
  checklist: [{ _id: 'c1', category: 'Battery system', label: 'Charge indicator', result: 'Problem', notes: '', problemDescription: 'Anzeige rot', severity: 'High' }],
};
const open = (role, routes) => renderApp('/inspections/p1', { user: person(role), routes: { 'GET /inspections/p1': { inspection }, 'GET /inspections': page('inspections'), ...routes } });

it('lets admins delete a completed inspection after asking', async () => {
  let calls = 0;
  open('admin', { 'DELETE /inspections/p1/completed': () => (++calls === 1 ? refuse(503, 'Bitte erneut versuchen') : { status: 204 }) });
  await userEvent.click(await screen.findByRole('button', { name: 'Löschen' }));
  const dialog = screen.getByRole('dialog', { name: 'Prüfung löschen?' });
  expect(dialog).toHaveTextContent('(1 Mangel)');
  expect(calls).toBe(0);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Endgültig löschen' }));
  expect(await within(dialog).findByText('Bitte erneut versuchen')).toBeInTheDocument();
  await userEvent.click(within(dialog).getByRole('button', { name: 'Endgültig löschen' }));
  expect(await screen.findByRole('heading', { name: 'Bootsprüfungen' })).toBeInTheDocument();
});

it('offers inspectors no deletion, not even of their own inspection', async () => {
  open('inspector');
  expect(await screen.findByRole('heading', { name: 'Prüfung: Seeadler' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Löschen' })).toBeNull();
});

// jsdom ignores the width, so every list shows its table and its phone version: the first one is used.
const first = (name) => screen.getAllByRole('button', { name })[0];

it('deletes from the list: completed records and drafts have different addresses', async () => {
  let rows = [inspection, { ...inspection, _id: 'p2', boatSnapshot: { ...inspection.boatSnapshot, name: 'Entwurf' }, status: 'In progress' }];
  const remove = (id) => () => { rows = rows.filter((row) => row._id !== id); return { status: 204 }; };
  const { requests } = renderApp('/inspections', { user: person('admin'), routes: { 'GET /inspections': () => page('inspections', rows), 'DELETE /inspections/p1/completed': remove('p1'), 'DELETE /inspections/p2': remove('p2') } });
  for (const name of ['Seeadler', 'Entwurf']) {
    await screen.findAllByRole('link', { name });
    await userEvent.click(first(`Prüfung ${name} löschen`));
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Prüfung löschen?' })).getByRole('button', { name: 'Endgültig löschen' }));
    await waitFor(() => expect(screen.queryByRole('link', { name })).toBeNull());
  }
  expect(requests.filter(({ key }) => key.startsWith('DELETE')).map(({ key }) => key)).toEqual(['DELETE /inspections/p1/completed', 'DELETE /inspections/p2']);
  expect(await screen.findByText('Noch keine Prüfungen vorhanden')).toBeInTheDocument();
});

const issue = { _id: 'i1', status: 'Open', severity: 'High', category: 'Other', description: 'Testmangel', createdAt: '2026-12-01T10:00:00Z', boat: { _id: 'b1', name: 'Seeadler', type: 'Tender' }, reportedBy: { _id: 'x', name: 'Jemand' }, assignedTo: null, inspection: 'p1', history: [], aiSuggestion: null };

it('goes back one page after deleting the only entry of the last page', async () => {
  const { requests } = renderApp('/problems?page=2', { user: person('admin'), routes: { 'GET /issues': { issues: [issue], total: 11, page: 2, pages: 2 }, 'DELETE /issues/i1': { status: 204 } } });
  await screen.findAllByRole('link', { name: 'Testmangel' });
  await userEvent.click(first('Mangel löschen: Testmangel'));
  await userEvent.click(within(screen.getByRole('dialog', { name: 'Mangel löschen?' })).getByRole('button', { name: 'Endgültig löschen' }));
  await waitFor(() => expect(requests.at(-1)).toMatchObject({ key: 'GET /issues', params: { page: '1' } }));
});

it('deletes a problem on its own page and returns to the list', async () => {
  renderApp('/problems/i1', { user: person('admin'), routes: { 'GET /issues/i1': { issue, aiDisclaimer: '' }, 'GET /users': page('users'), 'GET /issues': page('issues'), 'DELETE /issues/i1': { status: 204 } } });
  await userEvent.click(await screen.findByRole('button', { name: 'Löschen' }));
  await userEvent.click(within(screen.getByRole('dialog', { name: 'Mangel löschen?' })).getByRole('button', { name: 'Endgültig löschen' }));
  expect(await screen.findByText('Noch keine Mängel gemeldet')).toBeInTheDocument();
});

it.each(['inspector', 'technician'])('offers no deletion of problems to: %s', async (role) => {
  renderApp('/problems', { user: person(role), routes: { 'GET /issues': page('issues', [issue]) } });
  await screen.findAllByRole('link', { name: 'Testmangel' });
  expect(screen.queryByRole('button', { name: /löschen/i })).toBeNull();
});
