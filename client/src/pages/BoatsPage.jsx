import { Plus, Search } from 'lucide-react';
import { listBoats } from '../api/boats.js';
import BoatTable from '../components/boats/BoatTable.jsx';
import Button from '../components/ui/Button.jsx';
import { CONTROL } from '../components/ui/Field.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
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
        <div className="relative min-w-60 flex-1">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-600" />
          <input type="search" aria-label="Boote suchen" placeholder="Name, Kennnummer oder Hersteller" maxLength={100} value={params.get('search') ?? ''} onChange={(event) => update('search', event.target.value)} className={`${CONTROL} border-navy-200 pl-9`} />
        </div>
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
