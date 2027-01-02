import { deleteCompletedInspection, discardInspection } from '../../api/inspections.js';
import { plural } from '../../utils/format.js';
import DeleteButton from '../ui/DeleteButton.jsx';

/** Lets admins delete an inspection, for example a test. With "compact" only as an icon, for lists. */
export default function DeleteInspection({ inspection, compact = false, onDeleted }) {
  const completed = inspection.status === 'Completed';
  const problems = completed ? (inspection.counts?.problem ?? 0) : 0;
  return (
    <DeleteButton
      title="Prüfung löschen?"
      iconLabel={compact ? `Prüfung ${inspection.boatSnapshot.name} löschen` : undefined}
      onDelete={() => (completed ? deleteCompletedInspection : discardInspection)(inspection._id)}
      onDeleted={onDeleted}
    >
      <p>{completed ? 'Das abgeschlossene Protokoll' : 'Die laufende Prüfung'} von {inspection.boatSnapshot.name} wird endgültig gelöscht{problems > 0 && `. Gelöscht wird auch, was daraus an die Wartung gemeldet wurde (${plural(problems, 'Mangel', 'Mängel')}), mit dem gesamten Verlauf`}. Das lässt sich nicht rückgängig machen.</p>
    </DeleteButton>
  );
}
