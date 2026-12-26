import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { person, renderApp } from './helpers.jsx';

const analysis = { status: 'answered', category: 'Other', summary: 'Kurz gesagt', checks: ['Ansehen'], technicianRequired: true, technicianReason: 'Grund', disclaimer: 'Nur eine Empfehlung' };
async function ask(result) {
  renderApp('/assistant', { user: person('inspector'), routes: { 'POST /ai/analyze': { analysis: { ...analysis, ...result } } } });
  await userEvent.type(await screen.findByLabelText('Mangelbeschreibung'), 'Lampe defekt');
  await userEvent.click(screen.getByRole('button', { name: 'Assistenten fragen' }));
  expect(await screen.findByText('Nur eine Empfehlung')).toBeInTheDocument();
}

describe('AI assistant', () => {
  it('shows causes and names Gemini as the source', async () => {
    await ask({ source: 'gemini', possibleCauses: ['Leuchtmittel defekt'] });
    expect(screen.getByText('Mögliche Ursachen')).toBeInTheDocument();
    expect(screen.getByText('Leuchtmittel defekt')).toBeInTheDocument();
    expect(screen.getByText('Antwort von Google Gemini')).toBeInTheDocument();
  });

  it('says when the demo rules stepped in', async () => {
    await ask({ source: 'demo', fallback: true });
    expect(screen.getByText('Gemini nicht verfügbar: Antwort nach festen Regeln')).toBeInTheDocument();
    expect(screen.queryByText('Mögliche Ursachen')).toBeNull();
  });
});
