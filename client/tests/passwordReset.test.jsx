import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { refuse, renderApp } from './helpers.jsx';

const fill = async (password, confirm = password) => {
  await userEvent.type(await screen.findByLabelText(/^Neues Passwort$/), password);
  await userEvent.type(screen.getByLabelText('Neues Passwort bestätigen'), confirm);
  await userEvent.click(screen.getByRole('button', { name: 'Passwort speichern' }));
};

describe('forgotten password', () => {
  it('is requested from the sign-in page', async () => {
    const { sent } = renderApp('/login', { routes: { 'POST /auth/forgot-password': { message: 'ok' } } });
    await userEvent.click(await screen.findByRole('link', { name: 'Passwort vergessen?' }));
    await userEvent.type(await screen.findByLabelText('E-Mail-Adresse'), 'a@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Link anfordern' }));
    expect(await screen.findByText('E-Mail prüfen')).toBeInTheDocument();
    expect(sent('POST /auth/forgot-password')).toEqual({ email: 'a@example.com' });
  });

  it('sets a new password with the token of the link', async () => {
    const { sent } = renderApp('/reset-password#abc.def', { routes: { 'POST /auth/reset-password': { status: 204, body: '' } } });
    await fill('a-new-long-password');
    expect(await screen.findByText('Passwort geändert')).toBeInTheDocument();
    expect(sent('POST /auth/reset-password')).toEqual({ token: 'abc.def', newPassword: 'a-new-long-password' });
  });

  it('checks the passwords and shows a refused link', async () => {
    const { requests } = renderApp('/reset-password#abc.def', { routes: { 'POST /auth/reset-password': refuse(400, 'Der Link ist ungültig') } });
    await fill('a-new-long-password', 'something-different');
    expect(await screen.findByText('Die Passwörter stimmen nicht überein')).toBeInTheDocument();
    expect(requests.some((r) => r.key === 'POST /auth/reset-password')).toBe(false);
    await userEvent.clear(screen.getByLabelText('Neues Passwort bestätigen'));
    await userEvent.type(screen.getByLabelText('Neues Passwort bestätigen'), 'a-new-long-password');
    await userEvent.click(screen.getByRole('button', { name: 'Passwort speichern' }));
    expect(await screen.findByText('Der Link ist ungültig')).toBeInTheDocument();
  });

  it('explains a link without token', async () => {
    renderApp('/reset-password');
    expect(await screen.findByText('Link unvollständig')).toBeInTheDocument();
  });
});
