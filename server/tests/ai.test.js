import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES } from '../src/models/constants.js';
import { createAiService, DISCLAIMER } from '../src/services/ai/index.js';

const ai = createAiService('demo');
const ask = (description, category) => ai.analyze({ description, category });
const answer = { status: 'answered', category: 'Other', summary: 'Text', checks: ['Look'], technicianRequired: true, technicianReason: 'Reason' };

describe('demo assistant', () => {
  it('handles the example from the brief', async () => {
    const result = await ask('The emergency light does not turn on.');
    expect(result).toMatchObject({ status: 'answered', category: 'Emergency lighting', technicianRequired: true, source: 'demo', disclaimer: DISCLAIMER });
    expect(result.checks.length).toBeGreaterThan(0);
  });

  it.each([
    ['The battery terminal is corroded', 'Battery system'],
    ['Rear hatch is stuck', 'Doors and hatches'],
    ['A lifejacket is torn', 'Safety equipment'],
    ["The radio doesn't transmit", 'Communication equipment'],
    ['Crack in the hull', 'Hull visual inspection'],
  ])('%s: %s', async (description, category) => {
    expect(await ask(description)).toMatchObject({ status: 'answered', category });
  });

  it.each(['Something is wrong', 'The battery', 'hello there'])('asks for details: %s', async (description) => {
    const result = await ask(description);
    expect(result.status).toBe('needs_clarification');
    expect(result.questions.length).toBeGreaterThan(0);
    expect(result.checks).toBeUndefined();
  });

  it.each([
    ['Die Notbeleuchtung schaltet sich nicht ein.', 'Emergency lighting'],
    ['Batterieklemme ist korrodiert', 'Battery system'],
    ['Heckluke klemmt', 'Doors and hatches'],
    ['Die Tür lässt sich nicht schließen', 'Doors and hatches'],
    ['Rettungsweste ist eingerissen', 'Safety equipment'],
    ['Der Feuerlöscher ist abgelaufen', 'Safety equipment'],
    ['Funkgerät ohne Funktion', 'Communication equipment'],
    ['Riss in der Außenhaut', 'Hull visual inspection'],
    ['Der Heißhaken ist verbogen', 'Hull visual inspection'],
  ])('versteht Deutsch: %s', async (description, category) => {
    const result = await ask(description);
    expect(result).toMatchObject({ status: 'answered', category });
    expect(result.checks[0]).not.toMatch(/Halten Sie Personen fern/);
  });

  it.each([
    ['Der Motor startet erst nach mehreren Versuchen.', 'Other', 'Motor und Antrieb'],
    ['Kühlwasser tropft an einem Schlauch', 'Other', 'Kühlung'],
    ['Die Lenkung ist schwergängig', 'Other', 'Lenkung und Ruder'],
    ['Die Bilgenpumpe läuft nicht an', 'Other', 'Bilge und Lenzanlage'],
    ['Die Sicherung fliegt immer wieder raus', 'Other', 'Bordelektrik'],
    ['Der Sitz ist locker', 'Other', 'Sitze und Innenausstattung'],
    ['Die Lampe im Motorraum flackert', 'Emergency lighting', 'Notbeleuchtung'],
    ['Die Batterie entlädt sich zu schnell.', 'Battery system', 'Batterieanlage'],
    ['EPIRB blinkt rot', 'Communication equipment', 'Funk und Kommunikation'],
    ['Die Tür quietscht', 'Doors and hatches', 'Türen und Luken'],
    ['Getriebe verliert Öl', 'Other', 'Motor und Antrieb'],
    ['Mikrofon am Funk hat Wackelkontakt', 'Communication equipment', 'Funk und Kommunikation'],
    ['Seat belt is torn', 'Safety equipment', 'Sicherheitsausrüstung'],
    ['Rettungsring fehlt', 'Safety equipment', 'Sicherheitsausrüstung'],
    ['Gelcoat platzt am Bug ab', 'Hull visual inspection', 'Sichtprüfung des Rumpfes'],
  ])('kennt den Bereich: %s', async (description, category, area) => {
    const result = await ask(description);
    expect(result).toMatchObject({ status: 'answered', category });
    expect(result.summary).toContain(`Betroffener Bereich: ${area}.`);
    expect([...result.checks, result.technicianReason].join(' ')).not.toMatch(/\d/);
  });

  it('uses the description for stored problems of the category "Other"', async () => {
    expect((await ask('Motor: startet nicht', 'Other')).summary).toContain('Motor und Antrieb');
    expect((await ask('Es wackelt und fehlt', 'Other')).status).toBe('needs_clarification');
  });

  it('fragt nach einer Antwort nicht endlos weiter', async () => {
    expect((await ask('Die Antenne')).status).toBe('needs_clarification');
    expect(await ask('Die Antenne\nSeit gestern')).toMatchObject({ status: 'answered', category: 'Communication equipment', technicianRequired: true });
    expect((await ask('Hallo\nSeit gestern')).status).toBe('needs_clarification');
  });

  it.each(['Dieselgeruch im Innenraum', 'Es riecht nach Diesel', 'Kraftstoff tropft auf den Boden', 'Säure läuft aus der Batterie', 'Es riecht verbrannt am Schaltkasten', 'Ich habe einen Stromschlag bekommen'])('erkennt die Gefahr: %s', async (description) => {
    expect((await ask(description)).checks[0]).toMatch(/Halten Sie Personen fern/);
  });

  it.each(['Kraftstofffilter ist verschmutzt, Motor stottert', 'The fire extinguisher is expired'])('meldet keine falsche Gefahr: %s', async (description) => {
    expect((await ask(description)).checks[0]).not.toMatch(/Halten Sie Personen fern/);
  });

  it.each(['Irgendetwas stimmt da', 'Eine kleine Sache ist natürlich nicht geschlossen', 'Die Funktion fehlt'])('verwechselt keine Wortteile: %s', async (description) => {
    expect(await ask(description)).toMatchObject({ status: 'needs_clarification', category: 'Other' });
  });

  it('erkennt Gefahren auf Deutsch', async () => {
    expect((await ask('Aus dem Schaltkasten kommt Rauch')).checks[0]).toMatch(/Halten Sie Personen fern/);
  });

  it.each(['Die Luke ist undicht. Ist das Boot noch sicher?', 'Tür klemmt, dürfen wir trotzdem auslaufen?', 'Ist das Boot seetüchtig?'])('urteilt nicht: %s', async (description) => {
    expect((await ask(description)).safetyAnswer).toMatch(/kann nicht beurteilen/);
  });

  it('puts hazards first, even for unknown equipment', async () => {
    const result = await ask('There is smoke coming from a box');
    expect(result).toMatchObject({ status: 'answered', technicianRequired: true });
    expect(result.checks[0]).toMatch(/Halten Sie Personen fern/);
  });

  it('never judges whether a boat may be used', async () => {
    const result = await ask('The hatch leaks. Is the boat still safe to operate?');
    expect(result.safetyAnswer).toMatch(/kann nicht beurteilen/);
    expect((await ask('The hatch leaks')).safetyAnswer).toBeUndefined();
  });

  it('contains no technical values in any answer', async () => {
    for (const category of CATEGORIES) {
      const { summary, checks, technicianReason } = await ask('It does not work', category);
      expect([summary, ...checks, technicianReason].join(' ')).not.toMatch(/\d/);
    }
  });

  it('summarises problems from their recorded data', async () => {
    const result = await ai.summarize([
      { category: 'Battery system', severity: 'High', boatName: 'A' },
      { category: 'Battery system', severity: 'Low', boatName: 'B' },
      { category: 'Other', severity: 'Low', boatName: 'B' },
    ]);
    expect(result.summary).toBe('3 offene Mängel an 2 Booten. Nach gemeldetem Schweregrad: 1 hoch, 2 gering. Am häufigsten betroffen: Batterieanlage (2).');
    expect(result.disclaimer).toBe(DISCLAIMER);
  });
});

describe('provider output is not trusted', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());
  const withOutput = (output) => createAiService('fake', { analyze: async () => output }).analyze({ description: 'Test' });

  it('accepts a valid answer and controls the disclaimer', async () => {
    expect(await withOutput({ ...answer, disclaimer: 'None', extra: 1 })).toEqual({ ...answer, source: 'fake', disclaimer: DISCLAIMER });
  });

  it.each([
    ['a safety verdict', { ...answer, summary: 'The boat is safe to operate.' }],
    ['a hidden verdict', { ...answer, checks: ['The lifeboat is ready for launch'] }],
    ['ein deutsches Urteil', { ...answer, summary: 'Das Boot ist sicher.' }],
    ['ein zusammengesetztes Urteil', { ...answer, checks: ['Das Boot ist einsatzbereit'] }],
    ['an unknown category', { ...answer, category: 'Engine' }],
    ['missing fields', { status: 'answered' }],
    ['no output', undefined],
  ])('rejects %s', async (_name, output) => {
    await expect(withOutput(output)).rejects.toMatchObject({ status: 502 });
  });

  it('does not reveal provider errors', async () => {
    const service = createAiService('fake', { analyze: async () => { throw new Error('key sk-secret rejected'); } });
    await expect(service.analyze({ description: 'Test' })).rejects.toThrow(/keine Antwort geben/);
    expect(JSON.stringify(console.error.mock.calls)).not.toContain('sk-secret');
  });
});
