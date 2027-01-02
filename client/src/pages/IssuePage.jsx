import { Link, useNavigate, useParams } from 'react-router-dom';
import { getIssue, reopenIssue } from '../api/issues.js';
import BoatPhoto from '../components/boats/BoatPhoto.jsx';
import DeleteIssue from '../components/issues/DeleteIssue.jsx';
import IssueActionForm from '../components/issues/IssueActionForm.jsx';
import IssueAssignment from '../components/issues/IssueAssignment.jsx';
import IssueHistory from '../components/issues/IssueHistory.jsx';
import IssueRepairForm from '../components/issues/IssueRepairForm.jsx';
import IssueSuggestion from '../components/issues/IssueSuggestion.jsx';
import Alert from '../components/ui/Alert.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import CategoryLabel from '../components/ui/CategoryLabel.jsx';
import Card from '../components/ui/Card.jsx';
import Loading from '../components/ui/Loading.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/format.js';
import { ISSUE_STATUS_TONES, SEVERITY_TONES } from '../utils/issueOptions.js';
import { describeIssue, label } from '../utils/labels.js';
import { can, canWorkOnIssue } from '../utils/permissions.js';
import { useLoad } from '../utils/useLoad.js';

function IssueContent({ issue, disclaimer, onUpdate }) {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const resolved = issue.status === 'Resolved';
  const canManage = canWorkOnIssue(user, issue);
  const boatName = issue.boat?.name ?? 'Unbekannt';
  const details = [
    ['Boot', issue.boat && can(user, 'boats') ? <Link key="boat" to={`/boats/${issue.boat._id}`} className="underline">{boatName}</Link> : boatName],
    ['Kategorie', <CategoryLabel key="category" category={issue.category} />],
    ['Gemeldet von', issue.reportedBy?.name ?? 'Unbekannt'],
    ['Gemeldet am', formatDate(issue.createdAt)],
    ['Zuständig', issue.assignedTo?.name ?? 'Nicht zugewiesen'],
    ...(issue.inspection && can(user, 'inspections') ? [['Herkunft', <Link key="source" to={`/inspections/${issue.inspection}`} className="underline">Prüfprotokoll</Link>]] : []),
  ];
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge tone={ISSUE_STATUS_TONES[issue.status]}>{label(issue.status)}</StatusBadge>
        <StatusBadge tone={SEVERITY_TONES[issue.severity]}>Schweregrad: {label(issue.severity)}</StatusBadge>
        {isAdmin && <div className="ml-auto"><DeleteIssue issue={issue} onDeleted={() => navigate('/problems', { replace: true })} /></div>}
      </div>
      <h1 className="mt-3 text-xl font-semibold wrap-anywhere">{describeIssue(issue.description)}</h1>
      <Card className="mt-6 flex flex-col gap-6 sm:flex-row">
        <BoatPhoto type={issue.boat?.type} className="h-36 w-54 shrink-0 rounded-lg" />
        <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-3">
          {details.map(([term, value]) => (
            <div key={term} className="min-w-0">
              <dt className="text-xs font-medium text-navy-600">{term}</dt>
              <dd className="mt-1 font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <IssueSuggestion issue={issue} disclaimer={disclaimer} canRequest={canManage && !resolved && can(user, 'assistant')} onUpdate={onUpdate} />
        <div className="space-y-6">
          {!resolved && canManage && <IssueRepairForm issue={issue} onUpdate={onUpdate} />}
          {!resolved && isAdmin && <IssueAssignment issue={issue} onUpdate={onUpdate} />}
          {!resolved && !canManage && <p className="text-sm text-navy-600">Nur die Person, die diesen Mangel gemeldet hat, der zugewiesene Techniker oder die Administration kann ihn bearbeiten.</p>}
          <Card>
            <h2 className="font-semibold">Verlauf</h2>
            <IssueHistory issue={issue} />
          </Card>
          {resolved && isAdmin && (
            <Card>
              <h2 className="font-semibold">Mangel wieder öffnen</h2>
              <IssueActionForm label="Begründung" hint="Der bisherige Behebungsvermerk bleibt im Verlauf erhalten" submitLabel="Wieder öffnen" variant="secondary" onSubmit={async (notes) => onUpdate(await reopenIssue(issue._id, notes))} />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

export default function IssuePage() {
  const { id } = useParams();
  const { data, error, retry, setData } = useLoad((signal) => getIssue(id, signal), id);
  return (
    <>
      <BackLink to="/problems">Alle Mängel</BackLink>
      {error && <Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert>}
      {!data && !error && <Loading label="Mangel wird geladen" />}
      {data && <IssueContent key={id} issue={data.issue} disclaimer={data.aiDisclaimer} onUpdate={setData} />}
    </>
  );
}
