import { listAudit } from '../../api/users.js';
import { plural } from '../../utils/format.js';
import { useListQuery } from '../../utils/useListQuery.js';
import { AUDIT_ACTIONS } from '../../utils/userOptions.js';
import FilterSelect from '../ui/FilterSelect.jsx';
import PagedList from '../ui/PagedList.jsx';
import AuditList from '../users/AuditList.jsx';

export default function AuditSection() {
  const list = useListQuery(listAudit);
  return (
    <div>
      <h2 className="text-lg font-semibold">Änderungsprotokoll</h2>
      <p className="mt-1 mb-5 text-sm text-navy-600">Änderungen an Benutzern, Rollen und Einstellungen sowie gelöschte Prüfungen und Mängel. Einträge können nicht geändert oder gelöscht werden.</p>
      <FilterSelect label="Vorgang" all="Alle Vorgänge" options={AUDIT_ACTIONS} value={list.params.get('action')} onChange={(value) => list.update('action', value)} />
      <PagedList list={list} count={(total) => plural(total, 'Eintrag', 'Einträge')} loadingLabel="Protokoll wird geladen" empty={<p className="font-semibold">Keine Einträge vorhanden</p>}>
        <AuditList entries={list.data?.entries ?? []} />
      </PagedList>
    </div>
  );
}
