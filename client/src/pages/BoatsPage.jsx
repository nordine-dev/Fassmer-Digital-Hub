import { Plus } from 'lucide-react';
import { listBoats } from '../api/boats.js';
import BoatTable from '../components/boats/BoatTable.jsx';
import Button from '../components/ui/Button.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import { BOAT_STATUSES, BOAT_TYPES } from '../utils/boatOptions.js';
import { plural } from '../utils/format.js';
import { useListQuery } from '../utils/useListQuery.js';

export default function BoatsPage() {
  const list = useListQuery(listBoats);
  const { params, update, reset, data } = list;
  const filtered = ['search', 'type', 'status'].some((name) => params.get(name));
  return (
    <>
      <PageHeader title="Boote" intro="Erfasste Rettungsboote, Bereitschaftsboote und Tenderboote.">
        <Button to="/boats/new"><Plus size={16} aria-hidden="true" />Boot anlegen</Button>
      </PageHeader>

      <div className="mt-6 flex flex-wrap gap-3">
        <SearchField label="Boote suchen" placeholder="Name, Kennnummer oder Hersteller" value={params.get('search') ?? ''} onChange={(value) => update('search', value)} />
        <FilterSelect label="Typ" all="Alle Typen" options={BOAT_TYPES} value={params.get('type')} onChange={(value) => update('type', value)} />
        <FilterSelect label="Status" all="Alle Status" options={BOAT_STATUSES} value={params.get('status')} onChange={(value) => update('status', value)} />
      </div>

      <PagedList
        list={list}
        count={(total) => plural(total, 'Boot', 'Boote')}
        loadingLabel="Boote werden geladen"
        empty={
          <>
            <p className="font-semibold">{filtered ? 'Keine Boote entsprechen den Filtern' : 'Keine Boote auf dieser Seite'}</p>
            <Button variant="secondary" className="mt-4" onClick={reset}>Alle Boote anzeigen</Button>
          </>
        }
      >
        <BoatTable boats={data?.boats ?? []} />
      </PagedList>
    </>
  );
}
