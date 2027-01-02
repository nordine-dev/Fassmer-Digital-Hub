import { deleteIssue } from '../../api/issues.js';
import { describeIssue } from '../../utils/labels.js';
import DeleteButton from '../ui/DeleteButton.jsx';

/** Lets admins delete a problem, for example a test. With "compact" only as an icon, for lists. */
export default function DeleteIssue({ issue, compact = false, onDeleted }) {
  const name = describeIssue(issue.description);
  return (
    <DeleteButton title="Mangel löschen?" iconLabel={compact ? `Mangel löschen: ${name}` : undefined} onDelete={() => deleteIssue(issue._id)} onDeleted={onDeleted}>
      <p className="line-clamp-3 font-medium wrap-anywhere text-navy-900">{name}</p>
      <p>Der Mangel wird mit seinem gesamten Verlauf endgültig gelöscht. Das Prüfprotokoll bleibt unverändert. Das lässt sich nicht rückgängig machen.</p>
    </DeleteButton>
  );
}
