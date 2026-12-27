import { groupByCategory } from '../../utils/checklist.js';
import { RESULT_TONES } from '../../utils/inspectionOptions.js';
import { checkLabel, label } from '../../utils/labels.js';
import CategoryLabel from '../ui/CategoryLabel.jsx';
import Card from '../ui/Card.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';

/** Read-only checklist, for completed inspections and for other inspectors. */
export default function InspectionResults({ inspection }) {
  return (
    <>
      {groupByCategory(inspection.checklist).map(({ category, items }) => (
        <Card key={category} className="mt-6 overflow-hidden !p-0">
          <h2 className="border-b border-navy-100 bg-navy-50 px-5 py-3 font-semibold"><CategoryLabel category={category} /></h2>
          <ul className="divide-y divide-navy-100">
            {items.map((item) => (
              <li key={item._id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{checkLabel(item.label)}</span>
                  <StatusBadge tone={RESULT_TONES[item.result]}>{label(item.result)}</StatusBadge>
                </div>
                {item.result === 'Problem' && (
                  <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line">
                    <span className="font-semibold">Schweregrad {label(item.severity)}:</span> {item.problemDescription || 'Noch keine Beschreibung'}
                  </p>
                )}
                {item.notes && <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line text-navy-600"><span className="font-semibold">Bemerkung:</span> {item.notes}</p>}
              </li>
            ))}
          </ul>
        </Card>
      ))}
      {inspection.generalNotes && (
        <Card className="mt-6">
          <h2 className="font-semibold">Allgemeine Bemerkungen</h2>
          <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line text-navy-600">{inspection.generalNotes}</p>
        </Card>
      )}
    </>
  );
}
