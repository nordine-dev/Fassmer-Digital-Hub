import { ClipboardCheck, ClipboardList, TriangleAlert, UserCog, Users, UserX } from 'lucide-react';
import { label } from '../../utils/labels.js';
import StatTile from './StatTile.jsx';

const countOf = (rows, name) => rows.find((row) => row.name === name)?.count ?? 0;

export function AdminTiles({ users, unassignedProblems }) {
  const active = users.byRole.reduce((sum, row) => sum + row.count, 0);
  return (
    <section aria-label="Verwaltung" className="mt-8">
      <h2 className="text-lg font-semibold">Verwaltung</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatTile label="Aktive Benutzer" value={active} hint={users.byRole.map((row) => `${row.count} ${label(row.name)}`).join(', ')} icon={Users} to="/users?active=true" />
        <StatTile label="Deaktivierte Benutzer" value={users.inactive} hint="Ohne Zugang" icon={UserX} to="/users?active=false" />
        <StatTile label="Nicht zugewiesene Mängel" value={unassignedProblems} hint="Noch ohne Techniker" icon={UserCog} to="/problems?assigned=none" />
      </div>
    </section>
  );
}

export function InspectorTiles({ mine }) {
  return (
    <section aria-label="Meine Arbeit" className="mt-8">
      <h2 className="text-lg font-semibold">Meine Arbeit</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatTile label="Meine laufenden Prüfungen" value={mine.inProgress} hint="Noch nicht abgeschlossen" icon={ClipboardList} />
        <StatTile label="Meine abgeschlossenen Prüfungen" value={mine.completed} hint="Insgesamt" icon={ClipboardCheck} />
        <StatTile label="Von mir gemeldete Mängel" value={mine.problems} hint="Noch nicht behoben" icon={TriangleAlert} />
      </div>
    </section>
  );
}

export function TechnicianTiles({ issuesByStatus }) {
  const tiles = [['Open', 'Noch nicht begonnen', TriangleAlert], ['In progress', 'Reparatur läuft', ClipboardList], ['Resolved', 'Von Ihnen betreut', ClipboardCheck]];
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      {tiles.map(([status, hint, icon]) => <StatTile key={status} label={label(status)} value={countOf(issuesByStatus, status)} hint={hint} icon={icon} to={`/problems?status=${encodeURIComponent(status)}`} />)}
    </div>
  );
}
