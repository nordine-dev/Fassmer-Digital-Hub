import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/format.js';
import InspectionBadge from '../inspections/InspectionBadge.jsx';

export default function RecentInspections({ inspections }) {
  if (inspections.length === 0) return <p className="mt-4 text-sm text-navy-600">Hier erscheinen Aktivitäten, sobald die erste Prüfung begonnen wurde.</p>;
  return (
    <ul className="mt-3 divide-y divide-navy-100">
      {inspections.map((inspection) => (
        <li key={inspection._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="min-w-0">
            <Link to={`/inspections/${inspection._id}`} className="font-semibold wrap-anywhere text-navy-800 hover:underline">{inspection.boatSnapshot.name}</Link>
            <p className="text-xs text-navy-600">{inspection.inspectorName}, aktualisiert am {formatDate(inspection.updatedAt)}</p>
          </div>
          <InspectionBadge inspection={inspection} />
        </li>
      ))}
    </ul>
  );
}
