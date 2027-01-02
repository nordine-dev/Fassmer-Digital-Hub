// German display texts for the values stored in MongoDB. The stored values never change.
const LABELS = {
  // Roles
  inspector: 'Prüfer/-in',
  technician: 'Techniker/-in',
  admin: 'Administrator/-in',
  // Boat types
  'Enclosed lifeboat': 'Geschlossenes Rettungsboot',
  'Free-fall lifeboat': 'Freifall-Rettungsboot',
  'Open lifeboat': 'Offenes Rettungsboot',
  'Rescue boat': 'Bereitschaftsboot',
  'Fast rescue boat': 'Schnelles Bereitschaftsboot',
  Tender: 'Tenderboot',
  // Boat statuses
  'In service': 'In Betrieb',
  'Under maintenance': 'In Wartung',
  'Out of service': 'Außer Betrieb',
  Retired: 'Ausgemustert',
  // Categories
  'Battery system': 'Batterieanlage',
  'Emergency lighting': 'Notbeleuchtung',
  'Doors and hatches': 'Türen und Luken',
  'Safety equipment': 'Sicherheitsausrüstung',
  'Communication equipment': 'Funk und Kommunikation',
  'Hull visual inspection': 'Sichtprüfung des Rumpfes',
  Other: 'Sonstiges',
  // Checklist results
  OK: 'In Ordnung',
  Problem: 'Mangel',
  'Not checked': 'Nicht geprüft',
  // Inspection statuses and outcomes
  'In progress': 'In Bearbeitung',
  Completed: 'Abgeschlossen',
  Incomplete: 'Unvollständig',
  'No problems reported': 'Keine Mängel festgestellt',
  'Problems reported': 'Mängel festgestellt',
  // Severities
  Low: 'Gering',
  Medium: 'Mittel',
  High: 'Hoch',
  Critical: 'Kritisch',
  // Maintenance issues
  Open: 'Offen',
  Reported: 'Gemeldet',
  Resolved: 'Behoben',
  Reopened: 'Wieder geöffnet',
  Assigned: 'Zugewiesen',
  Unassigned: 'Nicht mehr zugewiesen',
  Started: 'Bearbeitung begonnen',
  Note: 'Wartungsnotiz',
  // Audit history
  'user.registered': 'Konto registriert',
  'user.created': 'Benutzer angelegt',
  'user.updated': 'Benutzerdaten geändert',
  'user.roleChanged': 'Rolle geändert',
  'user.activated': 'Konto aktiviert',
  'user.deactivated': 'Konto deaktiviert',
  'user.deleted': 'Konto gelöscht',
  'user.passwordReset': 'Passwort zurückgesetzt',
  'user.passwordChanged': 'Passwort geändert',
  'user.passwordRecovered': 'Passwort per E-Mail zurückgesetzt',
  'user.sessionsEnded': 'Andere Sitzungen beendet',
  'settings.updated': 'Einstellungen geändert',
  'inspection.deleted': 'Prüfung gelöscht',
  'issue.deleted': 'Wartungsmangel gelöscht',
  // Languages and page sizes
  de: 'Deutsch',
  10: '10 Einträge',
  25: '25 Einträge',
  50: '50 Einträge',
};

const CHECK_LABELS = {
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

/** Display text for a stored value. Unknown values are shown as they are. */
export const label = (value) => LABELS[value] ?? value;
export const checkLabel = (value) => CHECK_LABELS[value] ?? value;

/** Stored issue descriptions start with the checklist label, for example "Radio equipment: ...". */
export function describeIssue(description) {
  const end = description.indexOf(': ');
  const known = end > 0 && CHECK_LABELS[description.slice(0, end)];
  return known ? known + description.slice(end) : description;
}
