import { SEVERITY_COLORS, SEVERITY_TONES } from '../../utils/issueOptions.js';
import { label } from '../../utils/labels.js';
import IssueTable from '../issues/IssueTable.jsx';
import Card from '../ui/Card.jsx';
import DonutChart from './DonutChart.jsx';
import { TechnicianTiles } from './RoleTiles.jsx';

/** Only the technician's own assignments. */
export default function TechnicianDashboard({ data: { issuesByStatus, issuesBySeverity, issues } }) {
  return (
    <>
      <TechnicianTiles issuesByStatus={issuesByStatus} />
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1fr_18rem]">
        <Card className="overflow-hidden !p-0">
          <h2 className="px-6 py-5 font-semibold">Offene Aufträge, älteste zuerst</h2>
          {issues.length > 0 ? <IssueTable issues={issues} showAssignee={false} /> : <p className="px-6 pb-6 text-sm text-navy-600">Ihnen sind derzeit keine offenen Mängel zugewiesen.</p>}
        </Card>
        <Card>
          <h2 className="font-semibold">Nach Schweregrad</h2>
          <p className="text-xs text-navy-600">Noch nicht behoben</p>
          <DonutChart
            unit="Mängel"
            rows={issuesBySeverity.toReversed().map(({ name, count }) => ({ key: name, label: label(name), count, color: SEVERITY_COLORS[name], tone: SEVERITY_TONES[name] }))}
          />
        </Card>
      </div>
    </>
  );
}
