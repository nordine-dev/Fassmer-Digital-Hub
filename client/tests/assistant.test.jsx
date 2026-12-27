import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { page, person, refuse, renderApp } from './helpers.jsx';

const analysis = { status: 'answered', category: 'Other', summary: 'Kurz gesagt', checks: ['Ansehen'], technicianRequired: true, technicianReason: 'Grund', disclaimer: 'Nur eine Empfehlung' };
const boats = { 'GET /boats': page('boats') };
const write = async (text) => userEvent.type(screen.getByLabelText('Nachricht'), `${text}{Enter}`);
async function openChat(answer) {
  const app = renderApp('/boats', { user: person('inspector'), routes: { ...boats, 'POST /ai/analyze': answer } });
  await userEvent.click(await screen.findByRole('button', { name: 'KI-Assistent öffnen' }));
  return app;
}
async function ask(result) {
  await openChat({ analysis: { ...analysis, ...result } });
  await write('Lampe defekt');
  expect(await screen.findByText('Nur eine Empfehlung')).toBeInTheDocument();
}

describe('AI assistant', () => {
  it('shows causes and names Gemini as the source', async () => {
    await ask({ source: 'gemini', possibleCauses: ['Leuchtmittel defekt'] });
    expect(screen.getByText('Lampe defekt')).toBeInTheDocument();
    expect(screen.getByText('Mögliche Ursachen')).toBeInTheDocument();
    expect(screen.getByText('Leuchtmittel defekt')).toBeInTheDocument();
    expect(screen.getByText('Antwort von Google Gemini')).toBeInTheDocument();
  });

  it('says when the demo rules stepped in', async () => {
    await ask({ source: 'demo', fallback: true });
    expect(screen.getByText('Gemini nicht verfügbar: Antwort nach festen Regeln')).toBeInTheDocument();
    expect(screen.queryByText('Mögliche Ursachen')).toBeNull();
  });

  it('sends the description again with the reply to a question', async () => {
    const { requests } = await openChat(({ description }) => ({
      analysis: description.includes('\n') ? analysis : { status: 'needs_clarification', category: 'Other', questions: ['Welche Lampe?'], disclaimer: 'Hinweis' },
    }));
    await write('Lampe defekt');
    expect(await screen.findByText('Welche Lampe?')).toBeInTheDocument();
    await write('Innen');
    expect(await screen.findByText('Kurz gesagt', { exact: false })).toBeInTheDocument();
    expect(requests.filter(({ key }) => key === 'POST /ai/analyze').at(-1).body).toEqual({ description: 'Lampe defekt\nInnen' });
  });

  it('keeps the text when the request fails', async () => {
    await openChat(refuse(429, 'Zu viele Versuche'));
    await write('Lampe defekt');
    expect(await screen.findByText('Zu viele Versuche')).toBeInTheDocument();
    expect(screen.getByLabelText('Nachricht')).toHaveValue('Lampe defekt');
  });

  it('closes with Escape, keeps the conversation and can start again', async () => {
    await ask({ source: 'demo' });
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'KI-Assistent' })).toBeNull();
    const opener = screen.getByRole('button', { name: 'KI-Assistent öffnen' });
    await waitFor(() => expect(opener).toHaveFocus());
    await userEvent.click(opener);
    expect(screen.getByText('Lampe defekt')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Neuer Chat' }));
    expect(screen.queryByText('Lampe defekt')).toBeNull();
  });

  it('is not offered to technicians', async () => {
    renderApp('/problems', { user: person('technician'), routes: { 'GET /issues': page('issues') } });
    expect(await screen.findByRole('heading', { name: 'Wartungsmängel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'KI-Assistent öffnen' })).toBeNull();
  });
});
