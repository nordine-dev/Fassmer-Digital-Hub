import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { MaintenanceIssue } from '../src/models/MaintenanceIssue.js';
import { createGeminiProvider } from '../src/services/ai/geminiProvider.js';
import { aiMode, createAiFromEnv, createAiService, DISCLAIMER } from '../src/services/ai/index.js';

const KEY = 'fake-key-that-must-stay-secret';
const answer = {
  status: 'answered',
  category: 'Emergency lighting',
  summary: 'Die Notbeleuchtung reagiert nicht.',
  possibleCauses: ['Möglicherweise ist das Leuchtmittel defekt.'],
  checks: ['Leuchte auf sichtbare Schäden prüfen.'],
  technicianRequired: true,
  technicianReason: 'Die Ursache lässt sich nur vor Ort klären.',
  questions: [],
};
const description = 'Die Notbeleuchtung schaltet sich nicht ein.';

/** The AI service with a simulated Gemini API. No request leaves the test. */
function setup(respond, timeoutMs) {
  const generateContent = vi.fn(respond);
  const provider = createGeminiProvider({ apiKey: KEY, model: 'test-model', client: { models: { generateContent } }, timeoutMs });
  return { ai: createAiService('gemini', provider, createAiService('demo')), generateContent };
}
const replies = (value) => async () => ({ text: typeof value === 'string' ? value : JSON.stringify(value) });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('Gemini answers', () => {
  it('returns causes and checks with the fixed disclaimer', async () => {
    const { ai, generateContent } = setup(replies({ ...answer, disclaimer: 'none' }));
    const { questions, ...expected } = answer;
    expect(await ai.analyze({ description })).toEqual({ ...expected, source: 'gemini', disclaimer: DISCLAIMER });
    const [{ model, contents, config }] = generateContent.mock.calls[0];
    expect(model).toBe('test-model');
    expect(JSON.parse(contents)).toEqual({ mangelbeschreibung: description });
    expect(config.systemInstruction).toMatch(/immer auf Deutsch/);
    expect(config.systemInstruction).toMatch(/Beurteile niemals/);
  });

  it('can ask for details', async () => {
    const { ai } = setup(replies({ ...answer, status: 'needs_clarification', summary: '', possibleCauses: [], checks: [], technicianReason: '', questions: ['Welche Ausrüstung ist betroffen?'] }));
    expect(await ai.analyze({ description: 'Etwas ist kaputt' })).toMatchObject({ status: 'needs_clarification', source: 'gemini', questions: ['Welche Ausrüstung ist betroffen?'] });
  });

  it('keeps the category of a stored problem', async () => {
    const { ai } = setup(replies(answer));
    expect((await ai.analyze({ description, category: 'Battery system' })).category).toBe('Battery system');
  });

  it('still refuses to judge when the user asks for it', async () => {
    const { ai } = setup(replies(answer));
    expect((await ai.analyze({ description: 'Licht defekt. Dürfen wir auslaufen?' })).safetyAnswer).toMatch(/kann nicht beurteilen/);
  });

  it('replaces the steps of the model with the fixed ones in a danger', async () => {
    const { ai } = setup(replies({ ...answer, category: 'Other', checks: ['Den Tank aus der Nähe ansehen.'], technicianRequired: false }));
    const result = await ai.analyze({ description: 'Dieselgeruch im Innenraum' });
    expect(result).toMatchObject({ source: 'gemini', technicianRequired: true, possibleCauses: answer.possibleCauses });
    expect(result.checks[0]).toMatch(/Halten Sie Personen fern/);
    expect(result.checks).not.toContain('Den Tank aus der Nähe ansehen.');
  });

  it('answers a danger at once, even if the model asks back', async () => {
    const { ai } = setup(replies({ ...answer, status: 'needs_clarification', questions: ['Wo genau?'] }));
    const result = await ai.analyze({ description: 'Es kommt Rauch aus dem Kasten' });
    expect(result).toMatchObject({ status: 'answered', source: 'demo', disclaimer: DISCLAIMER });
    expect(result.checks[0]).toMatch(/Halten Sie Personen fern/);
  });

  it('never sends boat names, but shows them in the summary', async () => {
    const { ai, generateContent } = setup(replies({ summary: 'Boot-2 zuerst.', recommendations: ['Boot-1 danach prüfen.', 'Boot-9 bleibt.'] }));
    const issues = [{ category: 'Other', severity: 'Low', boatName: 'Seeadler' }, { category: 'Other', severity: 'High', boatName: 'Möwe' }];
    expect(await ai.summarize(issues)).toMatchObject({ source: 'gemini', summary: 'Möwe zuerst.', recommendations: ['Seeadler danach prüfen.', 'Boot-9 bleibt.'] });
    expect(JSON.stringify(generateContent.mock.calls)).not.toMatch(/Seeadler|Möwe/);
  });
});

describe('falls back to the demo rules', () => {
  const fail = (error) => async () => { throw error; };
  it.each([
    ['an API error', fail(Object.assign(new Error(`bad key ${KEY}`), { status: 429 }))],
    ['a network error', fail(new TypeError('fetch failed'))],
    ['text instead of JSON', replies('Gerne! Hier ist die Antwort')],
    ['an empty or blocked answer', async () => ({ text: undefined })],
    ['missing fields', replies({ status: 'answered' })],
    ['an unknown category', replies({ ...answer, category: 'Motor' })],
    ['a safety verdict', replies({ ...answer, summary: 'Das Boot ist sicher.' })],
    ['a verdict among the causes', replies({ ...answer, possibleCauses: ['Das Boot ist einsatzbereit.'] })],
    ['a permission to continue', replies({ ...answer, technicianReason: 'Das Boot kann weiterhin benutzt werden.' })],
    ['a harmless-sounding verdict', replies({ ...answer, summary: 'Der Mangel ist unbedenklich.' })],
  ])('after %s', async (_name, respond) => {
    const { ai } = setup(respond);
    const result = await ai.analyze({ description });
    expect(result).toMatchObject({ status: 'answered', source: 'demo', fallback: true, category: 'Emergency lighting', disclaimer: DISCLAIMER });
    expect(JSON.stringify([result, console.error.mock.calls])).not.toContain(KEY);
  });

  it('when Gemini takes too long', async () => {
    const { ai } = setup(({ config }) => new Promise((_resolve, reject) => { config.abortSignal.addEventListener('abort', () => reject(config.abortSignal.reason)); }), 20);
    expect(await ai.analyze({ description })).toMatchObject({ source: 'demo', fallback: true });
  });

  it('for summaries too', async () => {
    const { ai } = setup(fail(new Error('down')));
    expect(await ai.summarize([{ category: 'Other', severity: 'Low', boatName: 'A' }])).toMatchObject({ source: 'demo', fallback: true });
  });
});

describe('configuration', () => {
  const env = (values) => loadEnv({ JWT_SECRET: 'x'.repeat(32), ...values });

  it('uses Gemini only when chosen and with a key', async () => {
    expect(aiMode(env({}))).toBe('demo');
    expect(aiMode(env({ GEMINI_API_KEY: KEY }))).toBe('demo');
    expect(aiMode(env({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: KEY }))).toBe('gemini');
    const withoutKey = env({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: ' ' });
    expect(aiMode(withoutKey)).toBe('demo');
    const result = await createAiFromEnv(withoutKey).analyze({ description });
    expect(result.source).toBe('demo');
    expect(result.fallback).toBeUndefined();
  });

  it('has a default model that can be changed', () => {
    expect(env({ GEMINI_MODEL: '' }).GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
    expect(env({ GEMINI_MODEL: 'other' }).GEMINI_MODEL).toBe('other');
  });

  it('shows the mode, but never the key', async () => {
    const res = await request(createApp(env({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: KEY }))).get('/api/health');
    expect(res.body.ai).toEqual({ mode: 'gemini' });
    expect(JSON.stringify([res.body, res.headers])).not.toContain(KEY);
  });

  it('adds nothing to suggestions stored earlier', () => {
    const old = { source: 'demo', summary: 'Alt', preliminaryChecks: ['Prüfen'], technicianRequired: true, technicianReason: 'Grund' };
    const issue = MaintenanceIssue.hydrate({ _id: '0'.repeat(24), aiSuggestion: old });
    expect(issue.toObject().aiSuggestion).not.toHaveProperty('possibleCauses');
    expect(issue.isModified()).toBe(false);
    issue.aiSuggestion = { ...old, possibleCauses: ['Ursache'] };
    expect(issue.toObject().aiSuggestion.possibleCauses).toEqual(['Ursache']);
  });
});
