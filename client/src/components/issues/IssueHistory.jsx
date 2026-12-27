import { formatDateTime } from '../../utils/format.js';
import { describeIssue, label } from '../../utils/labels.js';
import StatusBadge from '../ui/StatusBadge.jsx';

const TONES = { Reported: 'danger', Resolved: 'success', Reopened: 'warning', Started: 'warning' };

/** Everything that happened to a problem, oldest first. */
export default function IssueHistory({ issue }) {
  const events = [
    { type: 'Reported', at: issue.createdAt, byName: issue.reportedBy?.name ?? 'Unbekannt', notes: describeIssue(issue.description) },
    ...issue.history,
  ];
  return (
    <ol className="mt-4 space-y-5">
      {events.map((event, index) => (
        <li key={index} className="border-l-2 border-navy-200 pl-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge tone={TONES[event.type]}>{label(event.type)}</StatusBadge>
            <span className="text-xs text-navy-600">{formatDateTime(event.at)} von {event.byName}</span>
          </div>
          <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line">{event.notes}</p>
        </li>
      ))}
    </ol>
  );
}
