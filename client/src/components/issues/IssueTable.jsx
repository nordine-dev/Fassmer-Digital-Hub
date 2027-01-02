import { formatDate } from '../../utils/format.js';
import { ISSUE_STATUS_TONES, SEVERITY_TONES } from '../../utils/issueOptions.js';
import { describeIssue, label } from '../../utils/labels.js';
import BoatPhoto, { PhotoNote } from '../boats/BoatPhoto.jsx';
import CategoryLabel from '../ui/CategoryLabel.jsx';
import DataList from '../ui/DataList.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';

const DESCRIPTION = { heading: 'Mangel', render: (issue) => <span className="line-clamp-3">{describeIssue(issue.description)}</span> };
const BOAT = { heading: 'Boot', render: (issue) => issue.boat?.name ?? 'Unbekannt' };
const REST = [
  { heading: 'Kategorie', render: (issue) => <CategoryLabel category={issue.category} />, minor: true },
  { heading: 'Schweregrad', render: (issue) => <StatusBadge tone={SEVERITY_TONES[issue.severity]}>{label(issue.severity)}</StatusBadge> },
  { heading: 'Zuständig', render: (issue) => issue.assignedTo?.name ?? 'Nicht zugewiesen' },
  { heading: 'Gemeldet am', render: (issue) => formatDate(issue.createdAt), nowrap: true, minor: true },
  { heading: 'Status', render: (issue) => <StatusBadge tone={ISSUE_STATUS_TONES[issue.status]}>{label(issue.status)}</StatusBadge>, badge: true },
];

export default function IssueTable({ issues, showBoat = true, showAssignee = true, renderActions }) {
  const rest = showAssignee ? REST : REST.filter((column) => column.heading !== 'Zuständig');
  const renderPhoto = showBoat ? (issue, className) => <BoatPhoto type={issue.boat?.type} className={className} /> : undefined;
  return (
    <>
      <DataList rows={issues} columns={showBoat ? [DESCRIPTION, BOAT, ...rest] : [DESCRIPTION, ...rest]} linkTo={(issue) => `/problems/${issue._id}`} renderPhoto={renderPhoto} renderActions={renderActions} />
      {showBoat && <PhotoNote />}
    </>
  );
}
