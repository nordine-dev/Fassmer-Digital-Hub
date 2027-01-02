import { Plus } from 'lucide-react';
import { listInspections } from '../api/inspections.js';
import InspectionTable from '../components/inspections/InspectionTable.jsx';
import Button from '../components/ui/Button.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import DeleteInspection from '../components/inspections/DeleteInspection.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { plural } from '../utils/format.js';
import { INSPECTION_OUTCOMES, INSPECTION_STATUSES } from '../utils/inspectionOptions.js';
import { useBoat } from '../utils/useBoat.js';
import { useListQuery } from '../utils/useListQuery.js';

export default function InspectionsPage() {
  const { isAdmin } = useAuth();
  const list = useListQuery(listInspections);
  const { params, update, reset, data } = list;
  const boatId = params.get('boat') ?? undefined;
  const { boat } = useBoat(boatId);
  const filtered = ['boat', 'status', 'outcome'].some((name) => params.get(name));
  return (
    <>
      <PageHeader title="Bootsprüfungen" intro={boatId ? `Prüfhistorie: ${boat?.name ?? 'ausgewähltes Boot'}` : 'Laufende und abgeschlossene Prüfungen aller Boote.'}>
        <Button to={boatId ? `/inspections/new?boat=${boatId}` : '/inspections/new'}><Plus size={16} aria-hidden="true" />Neue Prüfung</Button>
      </PageHeader>

      <div className="mt-6 flex flex-wrap gap-3">
        <FilterSelect label="Status" all="Alle Status" options={INSPECTION_STATUSES} value={params.get('status')} onChange={(value) => update('status', value)} />
        <FilterSelect label="Ergebnis" all="Alle Ergebnisse" options={INSPECTION_OUTCOMES} value={params.get('outcome')} onChange={(value) => update('outcome', value)} />
        {filtered && <Button variant="secondary" onClick={reset}>Filter zurücksetzen</Button>}
      </div>

      <PagedList
        list={list}
        count={(total) => plural(total, 'Prüfung', 'Prüfungen')}
        loadingLabel="Prüfungen werden geladen"
        empty={<p className="font-semibold">{filtered ? 'Keine Prüfungen entsprechen den Filtern' : 'Noch keine Prüfungen vorhanden'}</p>}
      >
        <InspectionTable inspections={data?.inspections ?? []} renderActions={isAdmin ? (inspection) => <DeleteInspection inspection={inspection} compact onDeleted={list.removed} /> : undefined} />
      </PagedList>
    </>
  );
}
