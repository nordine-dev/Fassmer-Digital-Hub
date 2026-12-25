import { CircleCheckBig, ClipboardList, Plus, Ship, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchDashboard } from '../api/inspections.js';
import CategoryChart from '../components/dashboard/CategoryChart.jsx';
import MonthlyChart from '../components/dashboard/MonthlyChart.jsx';
import { AdminTiles, InspectorTiles } from '../components/dashboard/RoleTiles.jsx';
import TechnicianDashboard from '../components/dashboard/TechnicianDashboard.jsx';
import RecentInspections from '../components/dashboard/RecentInspections.jsx';
import StatTile from '../components/dashboard/StatTile.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Loading from '../components/ui/Loading.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS_TONES } from '../utils/boatOptions.js';
import { label } from '../utils/labels.js';
import { can } from '../utils/permissions.js';
import { useLoad } from '../utils/useLoad.js';

const INTROS = {
  admin: 'Aktueller Stand der Boote, Prüfungen, Mängel und Benutzer.',
  inspector: 'Ihre Arbeit und der aktuelle Stand Ihrer Boote.',
  technician: 'Ihre zugewiesenen Mängel.',
};

function FleetDashboard({ data: { totals, inspectionsByMonth, problemsByCategory, boatsByStatus, recent, mine, users, unassignedProblems } }) {
  return (
    <>
      {mine && <InspectorTiles mine={mine} />}
      {mine && <h2 className="mt-8 text-lg font-semibold">Boote und Mängel</h2>}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Erfasste Boote" value={totals.boats} hint={`${totals.neverInspected} noch nicht geprüft`} icon={Ship} to="/boats" />
        <StatTile label="Abgeschlossene Prüfungen" value={totals.completed} hint="Insgesamt" icon={CircleCheckBig} to="/inspections?status=Completed" />
        <StatTile label="In Bearbeitung" value={totals.inProgress} hint="Laufende Prüfungen" icon={ClipboardList} to="/inspections?status=In+progress" />
        <StatTile label="Wartungsmängel" value={totals.problems} hint={`Nicht behoben, ${totals.problemsResolved} behoben`} icon={TriangleAlert} to="/problems" />
      </div>
      {users && <AdminTiles users={users} unassignedProblems={unassignedProblems} />}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Abgeschlossene Prüfungen</h2>
          <p className="text-xs text-navy-600">Nach Prüfdatum, letzte sechs Monate</p>
          <MonthlyChart months={inspectionsByMonth} />
        </Card>
        <Card>
          <h2 className="font-semibold">Wartungsmängel nach Kategorie</h2>
          <p className="text-xs text-navy-600">Noch nicht behoben</p>
          <CategoryChart categories={problemsByCategory} />
        </Card>
        <Card>
          <h2 className="font-semibold">Letzte Aktivitäten</h2>
          <RecentInspections inspections={recent} />
        </Card>
        <Card>
          <h2 className="font-semibold">Status der Boote</h2>
          <ul className="mt-3 divide-y divide-navy-100">
            {boatsByStatus.map(({ name, count }) => (
              <li key={name}>
                <Link to={`/boats?status=${encodeURIComponent(name)}`} className="flex items-center justify-between py-3 hover:bg-navy-50">
                  <StatusBadge tone={STATUS_TONES[name]}>{label(name)}</StatusBadge>
                  <span className="font-semibold tabular-nums">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, retry } = useLoad(fetchDashboard, 'dashboard');
  return (
    <>
      <PageHeader title="Übersicht" intro={INTROS[user.role]}>
        {can(user, 'inspections') && <Button to="/inspections/new"><Plus size={16} aria-hidden="true" />Neue Prüfung</Button>}
      </PageHeader>
      {error && <div className="mt-6"><Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert></div>}
      {!data && !error && <Loading label="Übersicht wird geladen" />}
      {data && (data.role === 'technician' ? <TechnicianDashboard data={data} /> : <FleetDashboard data={data} />)}
    </>
  );
}
