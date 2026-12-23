import { listIssues } from '../../api/issues.js';
import RecentSection from '../ui/RecentSection.jsx';
import IssueTable from './IssueTable.jsx';

const SHOWN = 5;

/** The latest problems of one boat, open and resolved. */
export default function BoatIssues({ boatId }) {
  return (
    <RecentSection title="Mängelhistorie" load={(signal) => listIssues({ boat: boatId, limit: SHOWN }, signal)} loadKey={boatId} shown={SHOWN} allLink={`/problems?boat=${boatId}`} empty="Für dieses Boot wurden keine Mängel gemeldet.">
      {({ issues }) => <IssueTable issues={issues} showBoat={false} />}
    </RecentSection>
  );
}
