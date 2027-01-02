import { listIssues } from '../api/issues.js';
import ProblemSummary from '../components/ai/ProblemSummary.jsx';
import DeleteIssue from '../components/issues/DeleteIssue.jsx';
import IssueTable from '../components/issues/IssueTable.jsx';
import Button from '../components/ui/Button.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { plural } from '../utils/format.js';
import { ISSUE_SEVERITIES } from '../utils/inspectionOptions.js';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../utils/issueOptions.js';
import { can } from '../utils/permissions.js';
import { useBoat } from '../utils/useBoat.js';
import { useListQuery } from '../utils/useListQuery.js';

const FILTERS = [
  { name: 'status', label: 'Status', all: 'Alle Status', options: ISSUE_STATUSES },
  { name: 'severity', label: 'Schweregrad', all: 'Alle Schweregrade', options: ISSUE_SEVERITIES },
  { name: 'category', label: 'Kategorie', all: 'Alle Kategorien', options: ISSUE_CATEGORIES },
];

const ASSIGNED = { name: 'assigned', label: 'Zuweisung', all: 'Alle Zuweisungen', options: [{ value: 'none', label: 'Nicht zugewiesen' }] };

export default function IssuesPage() {
  const { user, isAdmin } = useAuth();
  const technician = user.role === 'technician';
  const list = useListQuery(listIssues);
  const { params, update, reset, data } = list;
  const boatId = params.get('boat') ?? undefined;
  const { boat } = useBoat(boatId);
  const filtered = ['boat', 'status', 'severity', 'category', 'assigned'].some((name) => params.get(name));
  return (
    <>
      <PageHeader title="Wartungsmängel" intro={boatId ? `Mängelhistorie: ${boat?.name ?? 'ausgewähltes Boot'}` : technician ? 'Ihnen zugewiesene Mängel, offen und behoben.' : 'Bei Prüfungen festgestellte Mängel, offen und behoben.'} />
      {can(user, 'assistant') && <ProblemSummary key={boatId ?? 'all'} boatId={boatId} />}
      <div className="mt-6 flex flex-wrap gap-3">
        {(technician ? FILTERS : [...FILTERS, ASSIGNED]).map(({ name, ...filter }) => (
          <FilterSelect key={name} {...filter} value={params.get(name)} onChange={(value) => update(name, value)} />
        ))}
        {filtered && <Button variant="secondary" onClick={reset}>Filter zurücksetzen</Button>}
      </div>
      <PagedList
        list={list}
        count={(total) => plural(total, 'Mangel', 'Mängel')}
        loadingLabel="Mängel werden geladen"
        empty={<p className="font-semibold">{filtered ? 'Keine Mängel entsprechen den Filtern' : technician ? 'Ihnen sind keine Mängel zugewiesen' : 'Noch keine Mängel gemeldet'}</p>}
      >
        <IssueTable issues={data?.issues ?? []} showAssignee={!technician} renderActions={isAdmin ? (issue) => <DeleteIssue issue={issue} compact onDeleted={list.removed} /> : undefined} />
      </PagedList>
    </>
  );
}
