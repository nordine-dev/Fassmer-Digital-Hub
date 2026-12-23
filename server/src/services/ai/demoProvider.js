import { CATEGORY_LABELS, SEVERITY_LABELS } from '../../utils/labels.js';

/**
 * Demo provider: fixed rules instead of a real AI model, with no external calls.
 * It understands German and English descriptions and answers in German.
 * Texts describe only simple visual checks. They contain no technical values,
 * and never repeat the user's words, so a user's claim cannot look like AI advice.
 */

// "words" are whole English words. "stems" find German word parts, because German
// joins words (Heckluke, Batterieklemme). Look-arounds skip look-alikes such as
// "kleine" (Leine), "natürlich" (Tür), "Funktion" (Funk) and "geschlossen" (Schloss).
const EQUIPMENT = [
  {
    category: 'Battery system',
    words: ['battery', 'batteries', 'charger', 'charging', 'charge', 'terminal', 'terminals'],
    stems: /batterie|akku|ladeger|ladeanzeige|anschlussklemme|polklemme|(?<!\p{L})lädt(?!\p{L})/giu,
    checks: ['Gehäuse und Anschlussklemmen auf sichtbare Schäden, Korrosion oder Feuchtigkeit prüfen, ohne sie zu berühren.', 'Prüfen, ob Kabel sichtbar lose oder beschädigt sind.', 'Die Ladeanzeige ablesen und den angezeigten Zustand notieren.'],
  },
  {
    category: 'Emergency lighting',
    words: ['light', 'lights', 'lighting', 'lamp', 'lamps', 'bulb', 'searchlight', 'led'],
    stems: /leucht|(?<!pf)licht|lampe|scheinwerfer|laterne/giu,
    checks: ['Prüfen, ob der Schalter in der richtigen Stellung steht.', 'Leuchte und Gehäuse auf sichtbare Schäden oder Feuchtigkeit prüfen.', 'Prüfen, ob andere Leuchten am selben Stromkreis funktionieren, und das Ergebnis notieren.'],
  },
  {
    category: 'Doors and hatches',
    words: ['door', 'doors', 'hatch', 'hatches', 'hinge', 'hinges', 'seal', 'seals', 'gasket', 'gaskets', 'lock', 'locks', 'handle'],
    stems: /(?<!na)tür|luke|dichtung|scharnier|(?<!ge)schloss(?!en)|verriegel|griff/giu,
    checks: ['Auf Schmutz oder Gegenstände prüfen, die die Bewegung blockieren.', 'Dichtungen, Scharniere und Griffe auf sichtbaren Verschleiß oder Schäden prüfen.', 'Notieren, an welcher Stelle der Bewegung der Mangel auftritt.'],
  },
  {
    category: 'Safety equipment',
    words: ['lifejacket', 'lifejackets', 'jacket', 'suit', 'suits', 'extinguisher', 'first-aid', 'flare', 'flares', 'signals'],
    stems: /rettungsweste|schwimmweste|überlebensanz|feuerlöscher|erste-hilfe|verbandkasten|signalmittel|seenotsignal|fackel|signalrakete/giu,
    checks: ['Den Gegenstand aussondern und deutlich kennzeichnen, damit ihn niemand versehentlich benutzt.', 'Auf Vollständigkeit prüfen und sichtbare Schäden notieren.', 'Das Datum auf dem Etikett mit den Wartungsunterlagen vergleichen.'],
  },
  {
    category: 'Communication equipment',
    words: ['radio', 'vhf', 'antenna', 'antennas', 'beacon', 'epirb', 'speaker', 'microphone'],
    stems: /funk(?!tion)|antenne|ukw|notsender|lautsprecher|mikrofon/giu,
    checks: ['Prüfen, ob das Gerät eine Stromversorgung anzeigt.', 'Auf lose oder beschädigte Stecker und Antennenkabel prüfen.', 'Die genaue Anzeige am Gerät notieren. Keinen Notruf zu Testzwecken aussenden.'],
  },
  {
    category: 'Hull visual inspection',
    words: ['hull', 'fender', 'fenders', 'keel', 'rope', 'ropes', 'line', 'lines', 'hook', 'hooks', 'laminate', 'lifting'],
    stems: /rumpf|außenhaut|bordwand|(?<!\p{L})kiel|(?<!k)leine|haken|laminat|anschlagpunkt/giu,
    checks: ['Die betroffene Stelle fotografieren und ihre Lage notieren.', 'Die Umgebung auf weitere Schäden prüfen.', 'Mit früheren Prüfprotokollen vergleichen, ob sich die Stelle verändert hat.'],
  },
];

/** Matches whole words only. Unlike \b, this also works next to umlauts. */
const whole = (source) => new RegExp(`(?<!\\p{L})(?:${source})(?!\\p{L})`, 'iu');

// The first match wins, so the most serious symptoms come first.
const SYMPTOMS = [
  {
    text: 'Hitze-, Rauch- oder Funkenbildung',
    hazard: true,
    pattern: whole('smok\\w*|fire|burn\\w*|spark\\w*|hot|overheat\\w*|swollen|swelling|fumes|electric shock|rauch\\p{L}*|qualm\\p{L}*|feuer|brand|brennt|brandgeruch|verschmort\\p{L}*|funken\\p{L}*|heiß(?:e|er|es|en)?|überhitz\\p{L}*|aufgebläht\\p{L}*|geschwollen|stromschlag'),
  },
  { text: 'eine Undichtigkeit oder Feuchtigkeit', pattern: whole('leak\\w*|water|wet|moist\\w*|drip\\w*|flood\\w*|leck\\p{L}*|undicht\\p{L}*|wasser\\p{L}*|feucht\\p{L}*|nass\\p{L}*|tropf\\p{L}*') },
  { text: 'Korrosion oder Verfärbung', pattern: whole('corro\\w*|rust\\w*|discolou?r\\w*|oxid\\w*|korro\\p{L}*|rost\\p{L}*|\\p{L}*rostet|verfärb\\p{L}*') },
  { text: 'eine Beschädigung oder Verschleiß', pattern: whole('crack\\w*|broken?|damag\\w*|torn|tear|worn|wear|fray\\w*|dent\\w*|loose|bent|missing|expired|hole|riss\\p{L}*|\\p{L}*gerissen\\p{L}*|\\p{L}*gebrochen\\p{L}*|beschädig\\p{L}*|verschl[ei]+(?:ß|ss)\\p{L}*|abgenutzt\\p{L}*|ausgefranst\\p{L}*|delle\\p{L}*|lose\\p{L}*|locker\\p{L}*|verbogen\\p{L}*|fehlt|fehlen\\p{L}*|abgelaufen\\p{L}*|loch|löcher') },
  { text: 'eine eingeschränkte Beweglichkeit', pattern: whole('stuck|jam\\w*|stiff|block\\w*|hard to (?:open|close|move)|klemmt|klemmen|verklemmt|hakt|schwergängig\\p{L}*|nicht (?:öffnen|schließen|bewegen)') },
  { text: 'einen Funktionsausfall', pattern: whole("not|cannot|no|never|dead|fail\\w*|stop\\w*|faulty|defect\\w*|flicker\\w*|weak|dim|empty|intermittent\\w*|\\w+n't|nicht|kein\\p{L}*|nie|tot|ausfall\\p{L}*|ausgefallen\\p{L}*|ohne funktion|funktionslos|defekt\\p{L}*|gestört|störung\\p{L}*|flacker\\p{L}*|schwach\\p{L}*|leer|sporadisch|rauscht|kaputt\\p{L}*") },
  { text: 'eine Verschmutzung oder schlechte Lesbarkeit', minor: true, pattern: whole('dirt\\w*|dust\\w*|scratch\\w*|faded|label|sticker|hard to read|schmutz\\p{L}*|verschmutz\\p{L}*|staub\\p{L}*|verstaubt|kratzer|verkratzt|verblasst|aufkleber|schlecht lesbar|unleserlich') },
];

const HAZARD_CHECKS = ['Halten Sie Personen fern. Die Ausrüstung weder berühren noch bedienen.', 'Sofort die verantwortliche Person informieren und die vor Ort geltenden Notfallanweisungen befolgen.', 'Aus der Entfernung notieren, was wann beobachtet wurde.'];

function findEquipment(text) {
  const words = text.match(/[\p{L}-]+/gu) ?? [];
  const hits = (entry) => words.filter((word) => entry.words.includes(word)).length + (text.match(entry.stems)?.length ?? 0);
  const [best] = EQUIPMENT.map((entry) => ({ entry, count: hits(entry) })).sort((a, b) => b.count - a.count);
  return best.count > 0 ? best.entry : null;
}

/** @param {{ description: string, category?: string }} input category is given for stored problems */
async function analyze({ description, category }) {
  const text = description.normalize('NFC').toLowerCase().replaceAll('’', "'");
  const known = EQUIPMENT.find((entry) => entry.category === category);
  const equipment = known ?? findEquipment(text);
  const symptom = SYMPTOMS.find(({ pattern }) => pattern.test(text));

  if (!symptom?.hazard && (!equipment || !symptom)) {
    return {
      status: 'needs_clarification',
      category: equipment?.category ?? 'Other',
      questions: [
        ...(equipment ? [] : ['Welche Ausrüstung ist betroffen, zum Beispiel Batterie, Leuchte, Luke oder Funkgerät?']),
        ...(symptom ? [] : ['Was genau passiert, oder was funktioniert nicht wie erwartet?']),
        'Wann wurde der Mangel erstmals bemerkt, und tritt er jedes Mal auf?',
      ],
    };
  }

  const minor = Boolean(symptom.minor);
  return {
    status: 'answered',
    category: equipment?.category ?? 'Other',
    summary: `Die Beschreibung deutet auf ${symptom.text} hin. ${equipment ? `Betroffener Bereich: ${CATEGORY_LABELS[equipment.category]}.` : 'Die betroffene Ausrüstung geht aus der Beschreibung nicht eindeutig hervor.'}`,
    checks: symptom.hazard ? HAZARD_CHECKS : equipment.checks,
    technicianRequired: !minor,
    technicianReason: symptom.hazard
      ? 'Mögliche unmittelbare Gefahr. Eine qualifizierte Fachkraft muss die Ausrüstung prüfen, bevor sie wieder benutzt wird.'
      : minor
        ? 'Ziehen Sie eine qualifizierte Fachkraft hinzu, wenn der Mangel nach der Reinigung weiter besteht oder Schäden sichtbar sind.'
        : 'Eine qualifizierte Fachkraft sollte die Ausrüstung prüfen, da sich die Ursache aus einer Beschreibung nicht bestätigen lässt.',
  };
}

/** @param {{ category: string, severity: string, boatName: string }[]} issues at least one */
async function summarize(issues) {
  const count = (key) => {
    const totals = new Map();
    issues.forEach((issue) => totals.set(issue[key], (totals.get(issue[key]) ?? 0) + 1));
    return [...totals].sort((a, b) => b[1] - a[1]);
  };
  const severities = new Map(count('severity'));
  const [topCategory, topCount] = count('category')[0];
  const boats = count('boatName').length;
  const mix = Object.keys(SEVERITY_LABELS)
    .reverse()
    .filter((name) => severities.has(name))
    .map((name) => `${severities.get(name)} ${SEVERITY_LABELS[name].toLowerCase()}`);
  const urgent = issues.filter(({ severity }) => severity === 'Critical' || severity === 'High').length;
  return {
    summary: `${issues.length} ${issues.length === 1 ? 'offener Mangel' : 'offene Mängel'} an ${boats} ${boats === 1 ? 'Boot' : 'Booten'}. Nach gemeldetem Schweregrad: ${mix.join(', ')}. Am häufigsten betroffen: ${CATEGORY_LABELS[topCategory]} (${topCount}).`,
    recommendations: [
      urgent > 0
        ? `Zuerst ${urgent === 1 ? 'den Mangel' : `die ${urgent} Mängel`} mit hohem oder kritischem Schweregrad durch eine qualifizierte Fachkraft prüfen lassen.`
        : 'Die offenen Mängel in der Reihenfolge des Schweregrads durch eine qualifizierte Fachkraft prüfen lassen.',
      ...(topCount > 1 ? [`Prüfen, ob die Mängel in der Kategorie „${CATEGORY_LABELS[topCategory]}“ eine gemeinsame Ursache haben.`] : []),
      'Nach der Behebung im Vermerk festhalten, was durchgeführt wurde.',
    ],
  };
}

export const demoProvider = { analyze, summarize };
