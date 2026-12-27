import { OUTCOME_TONES } from '../../utils/inspectionOptions.js';
import { label } from '../../utils/labels.js';
import StatusBadge from '../ui/StatusBadge.jsx';

/** Open inspections show their status, completed ones their outcome. */
export default function InspectionBadge({ inspection: { status, outcome } }) {
  if (status === 'In progress') return <StatusBadge>{label(status)}</StatusBadge>;
  return <StatusBadge tone={OUTCOME_TONES[outcome]} wrap={outcome === 'Incomplete'}>{outcome === 'Incomplete' ? 'Abgeschlossen, Punkte ungeprüft' : label(outcome)}</StatusBadge>;
}
