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
// On a tie the earlier entry wins, so a lamp in the engine room counts as a lamp.
// Equipment without a category of its own is "Other" and has an "area" as its name.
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
    stems: /(?<!na)tür|luke|dichtung|scharnier|(?<!ge)schloss(?!en)|verriegel|griff|fenster|(?<!\p{L})scheiben?(?!\p{L})/giu,
    checks: ['Auf Schmutz oder Gegenstände prüfen, die die Bewegung blockieren.', 'Dichtungen, Scharniere und Griffe auf sichtbaren Verschleiß oder Schäden prüfen.', 'Notieren, an welcher Stelle der Bewegung der Mangel auftritt.'],
  },
  {
    category: 'Safety equipment',
    words: ['lifejacket', 'lifejackets', 'jacket', 'suit', 'suits', 'extinguisher', 'first-aid', 'flare', 'flares', 'signals', 'belt', 'belts'],
    stems: /rettungsweste|schwimmweste|überlebensanz|feuerlöscher|erste-hilfe|verbandkasten|signalmittel|seenotsignal|fackel|signalrakete|rettungsring|gurt/giu,
    checks: ['Den Gegenstand aussondern und deutlich kennzeichnen, damit ihn niemand versehentlich benutzt.', 'Auf Vollständigkeit prüfen und sichtbare Schäden notieren.', 'Das Datum auf dem Etikett mit den Wartungsunterlagen vergleichen.'],
  },
  {
    category: 'Communication equipment',
    words: ['radio', 'vhf', 'antenna', 'antennas', 'beacon', 'epirb', 'speaker', 'microphone', 'ais', 'gps', 'sart', 'navtex'],
    stems: /funk(?!tion)|antenne|ukw|notsender|lautsprecher|mikrofon/giu,
    checks: ['Prüfen, ob das Gerät eine Stromversorgung anzeigt.', 'Auf lose oder beschädigte Stecker und Antennenkabel prüfen.', 'Die genaue Anzeige am Gerät notieren. Keinen Notruf zu Testzwecken aussenden.'],
  },
  {
    category: 'Hull visual inspection',
    words: ['hull', 'fender', 'fenders', 'keel', 'rope', 'ropes', 'line', 'lines', 'hook', 'hooks', 'laminate', 'lifting', 'gelcoat', 'bug'],
    stems: /rumpf|außenhaut|bordwand|(?<!\p{L})kiel|(?<!k)leine|haken|laminat|anschlagpunkt|scheuerleiste/giu,
    checks: ['Die betroffene Stelle fotografieren und ihre Lage notieren.', 'Die Umgebung auf weitere Schäden prüfen.', 'Mit früheren Prüfprotokollen vergleichen, ob sich die Stelle verändert hat.'],
  },
  {
    category: 'Other',
    area: 'Kühlung',
    words: ['cooling', 'coolant', 'impeller'],
    stems: /kühl(?:wasser|mittel|system|kreislauf|ung|er(?!\p{L})|pumpe|schlauch)|seewasserfilter/giu,
    checks: ['Bei abgestelltem und abgekühltem Motor die sichtbaren Schläuche und Verbindungen auf Feuchtigkeit und Risse ansehen.', 'Unter dem Motor nach Spuren ausgetretener Flüssigkeit sehen und die Stelle fotografieren.', 'Notieren, ob eine Temperaturwarnung angezeigt wurde und wann. Keinen Deckel des Kühlsystems öffnen.'],
  },
  {
    category: 'Other',
    area: 'Motor und Antrieb',
    words: ['engine', 'motor', 'gearbox', 'propeller', 'starter', 'throttle'],
    stems: /motor|anlasser|getriebe|auspuff|keilriemen|propeller|schiffsschraube|antriebswelle/giu,
    checks: ['Bei abgestelltem Motor von außen auf ausgetretene Flüssigkeit, lose Teile und sichtbare Schäden sehen. Keine beweglichen Teile berühren.', 'Anzeigen und Warnleuchten am Fahrstand ablesen und notieren.', 'Notieren, wann der Mangel auftritt, zum Beispiel beim Starten, im Leerlauf oder während der Fahrt.'],
  },
  {
    category: 'Other',
    area: 'Lenkung und Ruder',
    words: ['steering', 'rudder', 'helm'],
    stems: /lenkung|(?<!b)ruder(?!boot)|steuerrad|steueranlage/giu,
    checks: ['Im Bereich von Steuerrad und Ruder auf Gegenstände sehen, die die Bewegung blockieren.', 'Sichtbare Teile der Lenkung auf Schäden, Korrosion und ausgetretene Flüssigkeit prüfen.', 'Notieren, in welcher Richtung und Stellung der Mangel auftritt.'],
  },
  {
    category: 'Other',
    area: 'Bilge und Lenzanlage',
    words: ['bilge'],
    stems: /bilge|lenzpumpe|lenzanlage/giu,
    checks: ['Den Wasserstand ansehen und mit Uhrzeit notieren, später erneut vergleichen.', 'Von außen nachsehen, ob Schmutz oder Gegenstände den Ansaugbereich der Pumpe verdecken.', 'Nach sichtbaren Stellen suchen, an denen Wasser eintritt, und sie fotografieren.'],
  },
  {
    category: 'Other',
    area: 'Bordelektrik',
    words: ['fuse', 'fuses', 'wiring', 'cable', 'cables', 'switchboard'],
    stems: /(?<!ver)sicherung(?!s?maßnahme)|schaltkasten|schalttafel|landstrom|kabel|stecker|steckdose|elektrik/giu,
    checks: ['Kabel, Stecker und Gehäuse nur ansehen: auf Verfärbung, Feuchtigkeit und sichtbare Schäden achten.', 'Notieren, welche Geräte betroffen sind und welche weiter funktionieren.', 'Eine ausgelöste Sicherung nicht wiederholt einschalten, sondern den Zustand notieren.'],
  },
  {
    category: 'Other',
    area: 'Sitze und Innenausstattung',
    words: ['seat', 'seats'],
    stems: /(?<!\p{L})sitz(?:e|es|bank|bänke|schale|polster)?(?!\p{L})/giu,
    checks: ['Sitz und Befestigung auf Risse, Korrosion und fehlende Teile ansehen.', 'Den betroffenen Platz deutlich kennzeichnen.', 'Die übrigen Sitze auf dieselbe Auffälligkeit ansehen und das Ergebnis notieren.'],
  },
];

/** Matches whole words only. Unlike \b, this also works next to umlauts. */
const whole = (source) => new RegExp(`(?<!\\p{L})(?:${source})(?!\\p{L})`, 'iu');

// Used once the user has answered a question and the defect is still not recognised, so nobody is asked forever.
const UNKNOWN_SYMPTOM = { text: 'einen Mangel, der sich nicht genauer einordnen lässt,' };

// The first match wins, so the most serious symptoms come first.
const FUEL = '(?:diesel|benzin|kraftstoff|treibstoff|fuel)';
const SYMPTOMS = [
  {
    text: 'einen elektrischen Schlag',
    hazard: true,
    firstAid: 'Nach einem Stromschlag sofort ärztliche Hilfe holen, auch wenn keine Beschwerden bestehen.',
    pattern: whole('stromschlag\\p{L}*|stromschläge|elektrischer schlag|elektrischen schlag|electric shock'),
  },
  {
    text: 'austretenden Kraftstoff oder Kraftstoffdämpfe',
    hazard: true,
    pattern: whole(`(?:${FUEL}|gas)s?(?:geruch|dämpfe)\\p{L}*|(?:riecht|stinkt|geruch|smells?)[^.]{0,30}${FUEL}|${FUEL}\\p{L}*[^.]{0,40}(?:riecht|stinkt|geruch|leck\\p{L}*|undicht\\p{L}*|tropf\\p{L}*|(?:läuft|tritt) aus|ausgelaufen|ausgetreten|leak\\w*|smells?)`),
  },
  {
    text: 'austretende Batteriesäure',
    hazard: true,
    pattern: whole('(?:batterie)?säure\\p{L}*|(?:battery )?acid|(?:batterie|akku)[^.]{0,20}(?:läuft aus|ausgelaufen|undicht)'),
  },
  {
    text: 'Hitze-, Rauch- oder Funkenbildung',
    hazard: true,
    pattern: whole('smok\\w*|fire(?! extinguisher)|burn\\w*|spark\\w*|hot|overheat\\w*|swollen|swelling|fumes|rauch\\p{L}*|qualm\\p{L}*|feuer|brand|brennt|brandgeruch|verschmort\\p{L}*|funken\\p{L}*|heiß(?:e|er|es|en)?|überhitz\\p{L}*|aufgebläht\\p{L}*|geschwollen|verbrannt\\p{L}*|angebrannt|schmort|knistert'),
  },
  { text: 'eine Undichtigkeit oder Feuchtigkeit', pattern: whole('leak\\w*|water|wet|moist\\w*|drip\\w*|flood\\w*|leck\\p{L}*|undicht\\p{L}*|wasser\\p{L}*|feucht\\p{L}*|nass\\p{L}*|tropf\\p{L}*|beschlagen|verliert|(?:läuft|tritt) aus') },
  { text: 'Korrosion oder Verfärbung', pattern: whole('corro\\w*|rust\\w*|discolou?r\\w*|oxid\\w*|korro\\p{L}*|rost\\p{L}*|\\p{L}*rostet|verfärb\\p{L}*') },
  { text: 'eine Beschädigung oder Verschleiß', pattern: whole('crack\\w*|broken?|damag\\w*|torn|tear|worn|wear|fray\\w*|dent\\w*|loose|bent|missing|expired|hole|riss\\p{L}*|\\p{L}*gerissen\\p{L}*|\\p{L}*gebrochen\\p{L}*|beschädig\\p{L}*|verschl[ei]+(?:ß|ss)\\p{L}*|abgenutzt\\p{L}*|ausgefranst\\p{L}*|delle\\p{L}*|lose\\p{L}*|locker\\p{L}*|verbogen\\p{L}*|fehlt|fehlen\\p{L}*|abgelaufen\\p{L}*|loch|löcher|kerben?|blasen|porös\\p{L}*|spröde\\p{L}*|sprung|schrammen?|\\p{L}*geknickt\\p{L}*|abgerissen|verformt\\p{L}*|unvollständig\\p{L}*|gelöst|ausgeschlagen|angeschlagen|(?:zu )?viel spiel|platzt|\\p{L}*geplatzt\\p{L}*|reißt|notch\\w*|blister\\w*') },
  { text: 'eine eingeschränkte Beweglichkeit', pattern: whole('stuck|jam\\w*|stiff|block\\w*|hard to (?:open|close|move)|klemmt|klemmen|verklemmt|hakt|schwergängig\\p{L}*|nicht (?:öffnen|schließen|bewegen)') },
  { text: 'ungewöhnliche Geräusche oder Vibrationen', pattern: whole('nois\\w*|rattl\\w*|squeak\\w*|vibrat\\w*|geräusch\\p{L}*|quietsch\\p{L}*|klapper\\p{L}*|knarr\\p{L}*|knarzt|brumm\\p{L}*|pfeift|rattert|schleift|vibrier\\p{L}*') },
  { text: 'einen Funktionsausfall', pattern: whole("not|cannot|no|never|dead|fail\\w*|stop\\w*|faulty|defect\\w*|flicker\\w*|weak|dim|empty|intermittent\\w*|\\w+n't|nicht|nich|kein\\p{L}*|nie|tot|ausfall\\p{L}*|ausgefallen\\p{L}*|ohne funktion|funktionslos|defekt\\p{L}*|gestört|störung\\p{L}*|flacker\\p{L}*|schwach\\p{L}*|leer|lehr|sporadisch|rauscht|kaputt\\p{L}*|entlädt|entlad\\p{L}*|erst nach|hält nur|durchgebrannt|dunkel|verstopft\\p{L}*|wackelkontakt|ohne strom|ohne spannung|zu schnell|zu langsam|langsam|geht (?:\\p{L}+ ){0,3}aus|fällt (?:\\p{L}+ ){0,3}aus|setzt aus|aussetzer|stottert|ruckelt|fliegt|springt (?:\\p{L}+ ){0,2}raus|ausgelöst") },
  { text: 'eine Warnanzeige', pattern: whole('warning\\w*|alarm\\p{L}*|\\p{L}*warnung\\p{L}*|warnleuchte|fehlermeldung|fehlercode|blink\\p{L}*|piept|rot|red') },
  { text: 'eine Verschmutzung oder schlechte Lesbarkeit', minor: true, pattern: whole('dirt\\w*|dust\\w*|scratch\\w*|faded|label|sticker|hard to read|schmutz\\p{L}*|verschmutz\\p{L}*|ablagerung\\p{L}*|staub\\p{L}*|verstaubt|kratzer|verkratzt|verblasst|aufkleber|schlecht lesbar|unleserlich') },
];

const HAZARD_CHECKS = ['Halten Sie Personen fern. Die Ausrüstung weder berühren noch bedienen.', 'Sofort die verantwortliche Person informieren und die vor Ort geltenden Notfallanweisungen befolgen.', 'Aus der Entfernung notieren, was wann beobachtet wurde.'];

const normalize = (description) => description.normalize('NFC').toLowerCase().replaceAll('’', "'");
const hazardAnswer = ({ firstAid }) => ({
  checks: firstAid ? [HAZARD_CHECKS[0], firstAid, ...HAZARD_CHECKS.slice(1)] : HAZARD_CHECKS,
  technicianRequired: true,
  technicianReason: 'Mögliche unmittelbare Gefahr. Eine qualifizierte Fachkraft muss die Ausrüstung prüfen, bevor sie wieder benutzt wird.',
});

/** Fixed steps if the text names an immediate danger, otherwise null. They also replace the steps of a real provider. */
export function hazardSteps(description) {
  const symptom = SYMPTOMS.find(({ hazard, pattern }) => hazard && pattern.test(normalize(description)));
  return symptom ? hazardAnswer(symptom) : null;
}

function findEquipment(text) {
  const words = text.match(/[\p{L}-]+/gu) ?? [];
  const hits = (entry) => words.filter((word) => entry.words.includes(word)).length + (text.match(entry.stems)?.length ?? 0);
  const [best] = EQUIPMENT.map((entry) => ({ entry, count: hits(entry) })).sort((a, b) => b.count - a.count);
  return best.count > 0 ? best.entry : null;
}

/** @param {{ description: string, category?: string }} input category is given for stored problems */
async function analyze({ description, category }) {
  const text = normalize(description);
  const known = category !== 'Other' && EQUIPMENT.find((entry) => entry.category === category);
  const equipment = known || findEquipment(text);
  const answered = text.trim().includes('\n');
  const symptom = SYMPTOMS.find(({ pattern }) => pattern.test(text)) ?? (answered && equipment ? UNKNOWN_SYMPTOM : undefined);

  if (!symptom?.hazard && (!equipment || !symptom)) {
    return {
      status: 'needs_clarification',
      category: equipment?.category ?? 'Other',
      questions: [
        ...(equipment ? [] : ['Welche Ausrüstung ist betroffen, zum Beispiel Batterie, Motor, Leuchte, Luke oder Funkgerät?']),
        ...(symptom ? [] : ['Was genau sehen, hören oder riechen Sie, oder was funktioniert nicht?']),
        'Wann wurde der Mangel erstmals bemerkt, und tritt er jedes Mal auf?',
      ],
    };
  }

  const minor = Boolean(symptom.minor);
  return {
    status: 'answered',
    category: equipment?.category ?? 'Other',
    summary: `Die Beschreibung deutet auf ${symptom.text} hin. ${equipment ? `Betroffener Bereich: ${equipment.area ?? CATEGORY_LABELS[equipment.category]}.` : 'Die betroffene Ausrüstung geht aus der Beschreibung nicht eindeutig hervor.'}`,
    ...(symptom.hazard
      ? hazardAnswer(symptom)
      : {
          checks: equipment.checks,
          technicianRequired: !minor,
          technicianReason: minor
            ? 'Ziehen Sie eine qualifizierte Fachkraft hinzu, wenn der Mangel nach der Reinigung weiter besteht oder Schäden sichtbar sind.'
            : 'Eine qualifizierte Fachkraft sollte die Ausrüstung prüfen, da sich die Ursache aus einer Beschreibung nicht bestätigen lässt.',
        }),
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
