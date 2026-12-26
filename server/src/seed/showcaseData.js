// A linked set of fictional demo data. People, boats, companies and findings are invented.
// example.com is reserved for examples, and 040 66969-... numbers are reserved for fiction.
// Dates are given as "days ago" and "days after the inspection", so the data always looks recent.

const user = (key, role, name, jobTitle, extension, active = true) => ({
  key, role, name, jobTitle, active, phone: `040 66969-${extension}`, email: `${key}@example.com`,
});
export const USERS = [
  user('katharina.brandt', 'admin', 'Katharina Brandt', 'Leiterin Flottenbetrieb', 101),
  user('jonas.petersen', 'inspector', 'Jonas Petersen', 'Prüfer Rettungsmittel', 111),
  user('miriam.albrecht', 'inspector', 'Miriam Albrecht', 'Prüferin Bootstechnik', 112),
  user('emre.aydin', 'technician', 'Emre Aydin', 'Bootselektriker', 121),
  user('lena.hoffmann', 'technician', 'Lena Hoffmann', 'Mechanikerin Antriebstechnik', 122),
  user('tobias.kranz', 'technician', 'Tobias Kranz', 'Bootsbauer', 123, false),
];

const boat = (key, name, identificationNumber, type, manufacturer, yearOfManufacture, status, assignedInspectors = []) => ({
  key, name, identificationNumber, type, manufacturer, yearOfManufacture, status, assignedInspectors,
});
export const BOATS = [
  boat('albatros', 'Albatros', 'FD-LB-101', 'Enclosed lifeboat', 'Example Marine Works', 2018, 'In service'),
  boat('moewe', 'Möwe', 'FD-LB-102', 'Enclosed lifeboat', 'Example Marine Works', 2020, 'Under maintenance'),
  boat('kormoran', 'Kormoran', 'FD-FF-103', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2021, 'In service'),
  boat('delfin', 'Delfin', 'FD-FR-104', 'Fast rescue boat', 'Imaginary Craft Ltd.', 2022, 'Under maintenance', ['miriam.albrecht']),
  boat('robbe', 'Robbe', 'FD-RB-105', 'Rescue boat', 'Imaginary Craft Ltd.', 2015, 'Out of service'),
  boat('leuchtfeuer', 'Leuchtfeuer', 'FD-TD-106', 'Tender', 'Fictional Boatyard Co.', 2019, 'In service'),
  boat('nordwind', 'Nordwind', 'FD-OL-107', 'Open lifeboat', 'Example Marine Works', 2009, 'In service'),
  boat('eisvogel', 'Eisvogel', 'FD-FF-108', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2023, 'In service', ['jonas.petersen']),
];

const ADMIN = 'katharina.brandt';
const EMRE = 'emre.aydin';
const LENA = 'lena.hoffmann';
const TOBIAS = 'tobias.kranz';

/**
 * problems: { checklist label: [severity, description, work] }
 * extra: findings outside the checklist, such as engine and cooling: [severity, description, work]
 * work: { to: technician, assigned: day, started: [day, note], notes: [[day, note]], resolved: [day, note] }
 * unchecked: { checklist label: reason }, or true for everything after the first two areas
 */
export const INSPECTIONS = [
  {
    key: 'albatros-1', boat: 'albatros', by: 'jonas.petersen', daysAgo: 152, status: 'Completed',
    notes: 'Halbjährliche Sichtprüfung im Trockendock. Zustand insgesamt gepflegt. Ein Befund an der Batterieanlage.',
    problems: {
      'Terminals and cables': ['Medium', 'Korrosion an der Minusklemme der Starterbatterie, weißlicher Belag sichtbar.', {
        to: EMRE, assigned: 1, started: [3, 'Batterieklemme begutachtet, Ersatzklemme bestellt.'],
        resolved: [8, 'Klemme ersetzt und Kabelschuh erneuert. Sichtkontrolle nach einer Woche ohne neuen Belag.'],
      }],
    },
    itemNotes: { 'Fire extinguisher': 'Plombe vorhanden, Prüfplakette lesbar.' },
  },
  {
    key: 'kormoran-1', boat: 'kormoran', by: 'miriam.albrecht', daysAgo: 124, status: 'Completed',
    notes: 'Prüfung vor Beginn der Herbstsaison. Alle Prüfpunkte ohne Befund.',
    itemNotes: { 'Hooks and lifting points': 'Leichte Gebrauchsspuren, keine sichtbaren Risse.' },
  },
  {
    key: 'robbe-1', boat: 'robbe', by: 'jonas.petersen', daysAgo: 96, status: 'Completed',
    notes: 'Prüfung nach längerer Liegezeit. Mehrere Befunde, das Boot wurde außer Betrieb gemeldet. Motorraum zusätzlich angesehen.',
    problems: {
      'Outer hull surface': ['High', 'Etwa handlanger Riss im Gelcoat an Backbord nahe der Scheuerleiste.', {
        to: TOBIAS, assigned: 2, started: [6, 'Schadstelle gereinigt, markiert und fotografiert.'], notes: [[9, 'Laminat unter dem Riss unauffällig, Reparatur im Gelcoat ausreichend.']],
        resolved: [15, 'Gelcoat ausgebessert und geglättet. Fotos liegen in der Wartungsakte.'],
      }],
      'Hooks and lifting points': ['Critical', 'Deutlicher Rost am vorderen Heißhaken, Beweglichkeit eingeschränkt.', {
        to: LENA, assigned: 1, started: [4, 'Haken gesperrt und gekennzeichnet. Herstellerunterlagen angefordert.'], notes: [[30, 'Austausch empfohlen. Lieferung des Ersatzteils steht noch aus.']],
      }],
    },
    extra: [
      ['High', 'Motor: startet erst nach mehreren Versuchen und geht im Leerlauf wieder aus.', {
        to: LENA, assigned: 1, started: [5, 'Kraftstofffilter stark verschmutzt. Filter ausgebaut und Ersatz bestellt.'],
      }],
    ],
  },
  {
    key: 'leuchtfeuer-1', boat: 'leuchtfeuer', by: 'miriam.albrecht', daysAgo: 68, status: 'Completed',
    notes: 'Regelmäßige Prüfung am Liegeplatz. Bei laufendem Motor zusätzlich den Kühlkreislauf beobachtet.',
    extra: [
      ['Medium', 'Kühlung: Tropfstelle an einer Schlauchverbindung des Kühlkreislaufs, Kühlmittelstand leicht gesunken.', {
        to: LENA, assigned: 1, started: [2, 'Schlauchschelle gelockert vorgefunden, Schlauch porös.'],
        resolved: [6, 'Schlauch und Schellen ersetzt. Probelauf ohne neue Tropfstelle.'],
      }],
    ],
  },
  {
    key: 'moewe-1', boat: 'moewe', by: 'jonas.petersen', daysAgo: 41, status: 'Completed',
    notes: 'Quartalsprüfung. Auffälligkeiten in der Bordelektrik, Boot zur Wartung gemeldet.',
    problems: {
      'Interior emergency light': ['High', 'Elektrik: Leuchte flackert und fällt nach wenigen Minuten aus.', {
        to: EMRE, assigned: 1, started: [3, 'Fehler nachvollzogen. Verdacht auf Feuchtigkeit in der Anschlussdose.'], notes: [[10, 'Anschlussdose getrocknet. Dichtung muss ersetzt werden.']],
      }],
      'Charge indicator': ['High', 'Batterie: Ladeanzeige bleibt trotz angeschlossenem Landstrom im roten Bereich.', { to: EMRE, assigned: 1 }],
    },
  },
  {
    key: 'nordwind-1', boat: 'nordwind', by: 'miriam.albrecht', daysAgo: 27, status: 'Completed',
    notes: 'Prüfung wegen einsetzenden Regens verkürzt. Offene Punkte beim nächsten Termin nachholen.',
    unchecked: { Searchlight: 'Kein Landstrom am Liegeplatz verfügbar.', 'Emergency beacon': 'Gerät ist zur Wartung beim Servicebetrieb.' },
  },
  {
    key: 'delfin-1', boat: 'delfin', by: 'miriam.albrecht', daysAgo: 16, status: 'Completed',
    notes: 'Prüfung nach einer Übungsfahrt. Besatzung meldete eine Temperaturwarnung am Motor.',
    problems: {
      'Radio equipment': ['Medium', 'Funkgerät schaltet ein, der Lautsprecher rauscht stark.', {}],
      'Fenders and grab lines': ['Low', 'Greifleine an Steuerbord an zwei Stellen ausgefranst.', {}],
    },
    extra: [
      ['Critical', 'Motor und Kühlung: Temperaturwarnung nach kurzer Fahrt, kaum Kühlwasseraustritt sichtbar.', {
        to: LENA, assigned: 0, started: [1, 'Motor abgestellt und gekennzeichnet. Seewasserfilter war mit Pflanzenresten zugesetzt.'], notes: [[4, 'Filter gereinigt. Impeller wird als Nächstes begutachtet.']],
      }],
    ],
  },
  {
    key: 'eisvogel-1', boat: 'eisvogel', by: 'jonas.petersen', daysAgo: 9, status: 'Completed',
    notes: 'Erste Prüfung nach der Überholung. Nur ein kleiner Befund an der Heckluke.',
    problems: { 'Seals and gaskets': ['Low', 'Dichtung der Heckluke an einer Ecke leicht eingerissen.', {}] },
  },
  {
    key: 'albatros-2', boat: 'albatros', by: 'jonas.petersen', daysAgo: 3, status: 'In progress', unchecked: true,
    notes: 'Folgeprüfung begonnen. Batterieanlage und Notbeleuchtung geprüft, Rest folgt.',
    itemNotes: { 'Terminals and cables': 'Neue Klemme ohne sichtbaren Belag.' },
  },
  {
    key: 'kormoran-2', boat: 'kormoran', by: 'miriam.albrecht', daysAgo: 1, status: 'In progress', unchecked: true,
    notes: 'Winterprüfung begonnen. Fortsetzung, sobald der Hallenplatz frei ist.',
  },
];

export { ADMIN };
