import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { page, person, renderApp } from './helpers.jsx';

const table = async () => within(await screen.findByRole('table'));

describe('pictures in lists', () => {
  it('shows the boat type for inspections', async () => {
    const row = { _id: 'p1', boatSnapshot: { name: 'Seeadler', identificationNumber: 'X-1', type: 'Tender' }, inspectorName: 'Test', inspectionDate: '2026-12-01', counts: { ok: 1, problem: 0, notChecked: 0 }, status: 'In progress', outcome: 'Incomplete' };
    renderApp('/inspections', { user: person('admin'), routes: { 'GET /inspections': page('inspections', [row]) } });
    expect((await table()).getByAltText('Beispielfoto: Tenderboot')).toBeInTheDocument();
    expect(screen.getByText(/zeigen nicht das jeweilige Boot/)).toBeInTheDocument();
  });

  it('shows photo and category for problems, even if the boat is gone', async () => {
    const issue = { _id: 'i1', status: 'Open', severity: 'High', category: 'Battery system', description: 'Defekt', createdAt: '2026-12-01T10:00:00Z', assignedTo: null };
    renderApp('/problems', { user: person('admin'), routes: { 'GET /issues': page('issues', [{ ...issue, boat: { _id: 'b1', name: 'Seeadler', type: 'Rescue boat' } }, { ...issue, _id: 'i2', boat: null }]) } });
    const list = await table();
    expect(list.getAllByAltText('Beispielfoto: Bereitschaftsboot')).toHaveLength(1);
    expect(list.getAllByText('Batterieanlage')).toHaveLength(2);
    expect(list.getByText('Unbekannt')).toBeInTheDocument();
  });

  it('shows initials beside the name of a user', async () => {
    renderApp('/users', { user: person('admin'), routes: { 'GET /users': page('users', [person('technician', { name: 'Änne von Test' })]) } });
    const list = await table();
    expect(list.getByText('ÄT')).toBeInTheDocument();
    expect(list.getByRole('link', { name: 'Änne von Test' })).toBeInTheDocument();
    expect(list.getByText('Techniker/-in')).toBeInTheDocument();
  });
});
