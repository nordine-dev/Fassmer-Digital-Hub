import { formatDateTime } from '../../utils/format.js';
import { label } from '../../utils/labels.js';

const FIELDS = {
  name: 'Name', email: 'E-Mail-Adresse', role: 'Rolle', phone: 'Telefon', jobTitle: 'Position', street: 'Straße', postalCode: 'Postleitzahl', city: 'Ort', country: 'Land',
  website: 'Website', logo: 'Logo', title: 'Titel', footer: 'Fußzeile', showLogo: 'Logo anzeigen', showNotes: 'Bemerkungen anzeigen', showSignature: 'Unterschriftenfeld',
  applicationName: 'Name der Anwendung', supportContact: 'Ansprechpartner', pageSize: 'Einträge je Seite', language: 'Sprache', registrationOpen: 'Registrierung geöffnet', sessionHours: 'Sitzungsdauer',
};
const YES_NO = { true: 'Ja', false: 'Nein' };
// Only fixed values are translated. A person named "Open" stays "Open".
const show = (field, value) => (['role', 'language'].includes(field) ? label(value) : (YES_NO[value] ?? value)) || 'leer';

/** Who changed what, newest first. */
export default function AuditList({ entries }) {
  return (
    <ol className="divide-y divide-navy-100">
      {entries.map((entry) => (
        <li key={entry._id} className="px-5 py-4 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="min-w-0 wrap-anywhere"><span className="font-semibold">{label(entry.action)}</span>{entry.targetName && `: ${entry.targetName}`}</span>
            <span className="text-xs text-navy-600">{formatDateTime(entry.createdAt)} von {entry.actorName}</span>
          </div>
          {entry.changes.length > 0 && (
            <ul className="mt-1.5 space-y-0.5 text-navy-600">
              {entry.changes.map((change) => {
                const field = change.field.split('.').at(-1);
                return <li key={change.field} className="wrap-anywhere">{FIELDS[field] ?? field}: {show(field, change.from)} → {show(field, change.to)}</li>;
              })}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
