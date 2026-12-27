import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, person, renderApp } from './helpers.jsx';

const boat = { _id: 'b1', name: 'Seeadler', identificationNumber: 'LB-0042', type: 'Tender', manufacturer: 'Fassmer', yearOfManufacture: 2020, status: 'In service', assignedInspectors: [], photoUpdatedAt: '2026-12-01T10:00:00Z', createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z' };
const user = person('inspector');
const file = new File(['x'], 'boot.jpg', { type: 'image/jpeg' });

// jsdom can neither decode nor draw pictures.
beforeEach(() => {
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 4000, height: 3000, close() {} })));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ fillRect() {}, drawImage() {} });
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(new Blob(['klein'], { type: 'image/jpeg' })));
  URL.createObjectURL = vi.fn(() => 'blob:test');
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('boat photo', () => {
  it('is chosen and sent together with a new boat', async () => {
    const { sent } = renderApp('/boats/new', { user, routes: { 'POST /boats': { boat } } });
    await userEvent.type(await screen.findByLabelText('Bootsname'), 'Seeadler');
    await userEvent.type(screen.getByLabelText('Kennnummer'), 'LB-0042');
    await userEvent.selectOptions(screen.getByLabelText('Typ'), 'Tender');
    await userEvent.type(screen.getByLabelText('Hersteller'), 'Fassmer');
    await userEvent.type(screen.getByLabelText('Baujahr'), '2020');
    expect(screen.getByRole('button', { name: 'Foto auswählen' })).toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText('Fotodatei'), file);
    expect(await screen.findByAltText('Vorschau des Fotos')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Boot anlegen' }));
    await waitFor(() => expect(sent('POST /boats')).toMatchObject({ name: 'Seeadler', photo: btoa('klein') }));
  });

  it('explains a file that is not a picture', async () => {
    createImageBitmap.mockRejectedValue(new Error('no picture'));
    renderApp('/boats/new', { user });
    await userEvent.upload(await screen.findByLabelText('Fotodatei'), file);
    expect(await screen.findByRole('alert')).toHaveTextContent('konnte nicht gelesen werden');
  });

  it.each([['keeps', false], ['removes', true]])('%s the stored photo when editing', async (_name, remove) => {
    const { sent } = renderApp('/boats/b1/edit', { user, routes: { 'GET /boats/b1': { boat }, 'GET /boats/b1/photo': {}, 'PUT /boats/b1': { boat } } });
    expect(await screen.findByAltText('Foto: Seeadler')).toBeInTheDocument();
    if (remove) await userEvent.click(screen.getByRole('button', { name: 'Foto entfernen' }));
    await userEvent.click(screen.getByRole('button', { name: 'Änderungen speichern' }));
    await waitFor(() => expect(sent('PUT /boats/b1')).toBeDefined());
    expect(sent('PUT /boats/b1').photo).toBe(remove ? null : undefined);
  });

  it('replaces the example in the list and is loaded only once', async () => {
    const { requests } = renderApp('/boats', { user, routes: { 'GET /boats': page('boats', [boat]), 'GET /boats/b1/photo': {} } });
    expect((await screen.findAllByAltText('Foto: Seeadler')).length).toBeGreaterThan(0);
    expect(screen.queryByAltText(/Beispielfoto/)).not.toBeInTheDocument();
    expect(requests.filter(({ key }) => key === 'GET /boats/b1/photo')).toHaveLength(1);
  });
});
