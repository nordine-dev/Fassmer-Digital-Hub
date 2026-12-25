// German names of stored values, for texts written by the server.
// They match client/src/utils/labels.js (checked by tests/sharedOptions.test.js).
export const CATEGORY_LABELS = {
  'Battery system': 'Batterieanlage',
  'Emergency lighting': 'Notbeleuchtung',
  'Doors and hatches': 'Türen und Luken',
  'Safety equipment': 'Sicherheitsausrüstung',
  'Communication equipment': 'Funk und Kommunikation',
  'Hull visual inspection': 'Sichtprüfung des Rumpfes',
  Other: 'Sonstiges',
};

export const SEVERITY_LABELS = { Low: 'Gering', Medium: 'Mittel', High: 'Hoch', Critical: 'Kritisch' };

export const BOAT_TYPE_LABELS = {
  'Enclosed lifeboat': 'Geschlossenes Rettungsboot',
  'Free-fall lifeboat': 'Freifall-Rettungsboot',
  'Open lifeboat': 'Offenes Rettungsboot',
  'Rescue boat': 'Bereitschaftsboot',
  'Fast rescue boat': 'Schnelles Bereitschaftsboot',
  Tender: 'Tenderboot',
};

export const RESULT_LABELS = { OK: 'In Ordnung', Problem: 'Mangel', 'Not checked': 'Nicht geprüft' };

export const OUTCOME_LABELS = {
  Incomplete: 'Unvollständig',
  'No problems reported': 'Keine Mängel festgestellt',
  'Problems reported': 'Mängel festgestellt',
};

export const CHECK_LABELS = {
  'Battery housing and mounting': 'Batteriegehäuse und Halterung',
  'Terminals and cables': 'Anschlussklemmen und Kabel',
  'Charge indicator': 'Ladeanzeige',
  'Interior emergency light': 'Notleuchte im Innenraum',
  'Exterior position light': 'Positionslicht außen',
  Searchlight: 'Suchscheinwerfer',
  'Opening and closing': 'Öffnen und Schließen',
  'Seals and gaskets': 'Dichtungen',
  'Locks and handles': 'Verriegelungen und Griffe',
  'Lifejackets and immersion suits': 'Rettungswesten und Überlebensanzüge',
  'First-aid kit': 'Erste-Hilfe-Ausrüstung',
  'Fire extinguisher': 'Feuerlöscher',
  'Distress signals': 'Seenotsignalmittel',
  'Radio equipment': 'Funkanlage',
  'Emergency beacon': 'Seenotfunkbake (EPIRB)',
  'Antennas and connections': 'Antennen und Anschlüsse',
  'Outer hull surface': 'Außenhaut',
  'Fenders and grab lines': 'Fender und Greifleinen',
  'Hooks and lifting points': 'Heißhaken und Anschlagpunkte',
};
