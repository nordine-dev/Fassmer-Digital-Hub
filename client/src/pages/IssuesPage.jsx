import { listIssues } from '../api/issues.js';
import ProblemSummary from '../components/ai/ProblemSummary.jsx';
import IssueTable from '../components/issues/IssueTable.jsx';
import Button from '../components/ui/Button.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { plural } from '../utils/format.js';
import { ISSUE_SEVERITIES } from '../utils/inspectionOptions.js';
import { ISSUE_CATEGORIES } from '../utils/issueOptions.js';
import { useBoat } from '../utils/useBoat.js';
import { useListQuery } from '../utils/useListQuery.js';

const FILTERS = [
  // "In progress" exists in the data model, but nothing sets it yet.
  { name: 'status', label: 'Status', all: 'Offen und behoben', options: ['Open', 'Resolved'] },
  { name: 'severity', label: 'Schweregrad', all: 'Alle Schweregrade', options: ISSUE_SEVERITIES },
  { name: 'category', label: 'Kategorie', all: 'Alle Kategorien', options: ISSUE_CATEGORIES },
];

export default function IssuesPage() {
  const list = useListQuery(listIssues);
  const { params, update, reset, data } = list;
  const boatId = params.get('boat') ?? undefined;
  const { boat } = useBoat(boatId);
  const filtered = ['boat', 'status', 'severity', 'category'].some((name) => params.get(name));
  return (
    <>
      <PageHeader title="Wartungsmängel" intro={boatId ? `Mängelhistorie: ${boat?.name ?? 'ausgewähltes Boot'}` : 'Bei Prüfungen festgestellte Mängel, offen und behoben.'} />
      <ProblemSummary key={boatId ?? 'all'} boatId={boatId} />
      <div className="mt-6 flex flex-wrap gap-3">
        {FILTERS.map(({ name, ...filter }) => (
          <FilterSelect key={name} {...filter} value={params.get(name)} onChange={(value) => update(name, value)} />
        ))}
        {filtered && <Button variant="secondary" onClick={reset}>Filter zurücksetzen</Button>}
      </div>
      <PagedList
        list={list}
        count={(total) => plural(total, 'Mangel', 'Mängel')}
        loadingLabel="Mängel werden geladen"
        empty={<p className="font-semibold">{filtered ? 'Keine Mängel entsprechen den Filtern' : 'Noch keine Mängel gemeldet'}</p>}
      >
        <IssueTable issues={data?.issues ?? []} />
      </PagedList>
    </>
  );
}
