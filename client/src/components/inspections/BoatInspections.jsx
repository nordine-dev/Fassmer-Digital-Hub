import { listInspections } from '../../api/inspections.js';
import RecentSection from '../ui/RecentSection.jsx';
import InspectionTable from './InspectionTable.jsx';

const SHOWN = 5;

/** The latest inspections of one boat, with a link to the full history. */
export default function BoatInspections({ boatId }) {
  return (
    <RecentSection title="Prüfhistorie" load={(signal) => listInspections({ boat: boatId, limit: SHOWN }, signal)} loadKey={boatId} shown={SHOWN} allLink={`/inspections?boat=${boatId}`} empty="Dieses Boot wurde noch nicht geprüft.">
      {({ inspections }) => <InspectionTable inspections={inspections} showBoat={false} />}
    </RecentSection>
  );
}
