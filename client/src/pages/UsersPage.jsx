import { Plus, Search } from 'lucide-react';
import { listUsers } from '../api/users.js';
import Button from '../components/ui/Button.jsx';
import DataList from '../components/ui/DataList.jsx';
import { CONTROL } from '../components/ui/Field.jsx';
import FilterSelect from '../components/ui/FilterSelect.jsx';
import PagedList from '../components/ui/PagedList.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { RoleLabel, UserAvatar } from '../components/users/UserIdentity.jsx';
import UserStatusBadge from '../components/users/UserStatusBadge.jsx';
import { formatDate, plural } from '../utils/format.js';
import { useListQuery } from '../utils/useListQuery.js';
import { USER_ROLES } from '../utils/userOptions.js';

const COLUMNS = [
  { heading: 'Name', render: (user) => <span className="inline-flex items-center gap-3"><UserAvatar user={user} />{user.name}</span> },
  { heading: 'E-Mail-Adresse', render: (user) => <span className="break-all">{user.email}</span> },
  { heading: 'Rolle', render: (user) => <RoleLabel role={user.role} />, nowrap: true },
  { heading: 'Angelegt am', render: (user) => formatDate(user.createdAt), nowrap: true },
  { heading: 'Letzte Anmeldung', render: (user) => (user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Unbekannt'), nowrap: true },
  { heading: 'Status', render: (user) => <UserStatusBadge user={user} />, badge: true },
];

export default function UsersPage() {
  const list = useListQuery(listUsers);
  const { params, update, reset, data } = list;
  return (
    <>
      <PageHeader title="Benutzerverwaltung" intro="Konten, Rollen und Zugänge verwalten.">
        <Button to="/users/new"><Plus size={16} aria-hidden="true" />Benutzer anlegen</Button>
      </PageHeader>
      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-600" />
          <input type="search" aria-label="Benutzer suchen" placeholder="Name, E-Mail-Adresse oder Position" maxLength={100} value={params.get('search') ?? ''} onChange={(event) => update('search', event.target.value)} className={`${CONTROL} border-navy-200 pl-9`} />
        </div>
        <FilterSelect label="Rolle" all="Alle Rollen" options={USER_ROLES} value={params.get('role')} onChange={(value) => update('role', value)} />
        <FilterSelect label="Status" all="Aktive und deaktivierte" options={[{ value: 'true', label: 'Nur aktive' }, { value: 'false', label: 'Nur deaktivierte' }]} value={params.get('active')} onChange={(value) => update('active', value)} />
      </div>
      <PagedList
        list={list}
        count={(total) => plural(total, 'Benutzer', 'Benutzer')}
        loadingLabel="Benutzer werden geladen"
        empty={<><p className="font-semibold">Keine Benutzer entsprechen den Filtern</p><Button variant="secondary" className="mt-4" onClick={reset}>Alle Benutzer anzeigen</Button></>}
      >
        <DataList rows={data?.users ?? []} columns={COLUMNS} linkTo={(user) => `/users/${user._id}`} />
      </PagedList>
    </>
  );
}
