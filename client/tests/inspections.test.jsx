import { screen, within } from '@testing-library/react';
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
  expect(dialog).toHaveTextContent('zusammen mit 1 Wartungsmangel');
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
