import { Link } from 'react-router-dom';
import { formatDate, formatDay } from '../../utils/format.js';
import { label } from '../../utils/labels.js';
import Card from '../ui/Card.jsx';

/** Who inspected which boat, and when. */
export default function InspectionSummary({ inspection }) {
  const { boatSnapshot: boat } = inspection;
  const details = [
    ['Boot', <Link key="boat" to={`/boats/${inspection.boat}`} className="underline">{boat.name}</Link>],
    ['Kennnummer', boat.identificationNumber],
    ['Typ', label(boat.type)],
    ['Hersteller, Baujahr', `${boat.manufacturer}, ${boat.yearOfManufacture}`],
    ['Prüfer/-in', inspection.inspectorName],
    ['Prüfdatum', formatDay(inspection.inspectionDate)],
    ...(inspection.completedAt ? [['Abgeschlossen am', formatDate(inspection.completedAt)]] : []),
  ];
  return (
    <Card className="mt-6">
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {details.map(([term, value]) => (
          <div key={term} className="min-w-0">
            <dt className="text-xs font-medium text-navy-600">{term}</dt>
            <dd className="mt-1 font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
