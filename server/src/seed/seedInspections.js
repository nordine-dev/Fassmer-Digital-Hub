import { createChecklist } from '../config/checklistTemplate.js';
import mongoose from '../config/mongoose.js';
import { Boat, Inspection, MaintenanceIssue, User } from '../models/index.js';
import { buildIssues, snapshotBoat } from '../services/inspectionService.js';
import { DEMO_INSPECTOR } from './demoData.js';

// Fictional results: [boat ID, months ago, status, { checklist label: [severity, description] }]
const DEMO_INSPECTIONS = [
  ['DEMO-LB-001', 5, 'Completed', {}],
  ['DEMO-FF-001', 4, 'Completed', { 'Seals and gaskets': ['Medium', 'Sichtbarer Verschleiß an der Dichtung der Heckluke.'] }],
  ['DEMO-LB-002', 3, 'Completed', { 'Interior emergency light': ['High', 'Die Leuchte schaltet sich nicht ein.'], 'Terminals and cables': ['Medium', 'Verfärbung an einer Anschlussklemme.'] }],
  ['DEMO-TD-001', 2, 'Completed', {}],
  ['DEMO-RB-001', 1, 'Completed', { 'Radio equipment': ['High', 'Bei der Prüfung kein Ton aus dem Lautsprecher.'], 'Fenders and grab lines': ['Low', 'Eine Greifleine ist ausgefranst.'] }],
  ['DEMO-LB-001', 0, 'Completed', { 'Charge indicator': ['Low', 'Die Anzeige ist schlecht lesbar.'] }],
  ['DEMO-FF-002', 0, 'In progress', {}],
];

/** Adds demo inspections to the demo boats. Runs only while there are no inspections or issues. */
export async function seedInspections(now = new Date()) {
  if ((await Inspection.exists({})) || (await MaintenanceIssue.exists({}))) {
    throw new Error('Die Datenbank enthält bereits Prüfungen oder Mängel. Es wurde nichts geändert.');
  }
  const [inspector, boats] = await Promise.all([
    User.findOne({ email: DEMO_INSPECTOR.email }),
    Boat.find({ identificationNumber: { $in: DEMO_INSPECTIONS.map(([id]) => id) } }),
  ]);
  const byId = new Map(boats.map((boat) => [boat.identificationNumber, boat]));
  if (!inspector || DEMO_INSPECTIONS.some(([id]) => !byId.has(id))) {
    throw new Error('Das Demo-Prüferkonto oder ein Demoboot fehlt. Es wurde nichts geändert.');
  }

  const documents = DEMO_INSPECTIONS.map(([id, monthsAgo, status, problems]) => {
    const boat = byId.get(id);
    const completed = status === 'Completed';
    return {
      boat: boat._id,
      boatSnapshot: snapshotBoat(boat),
      inspector: inspector._id,
      inspectorName: inspector.name,
      // The first of the month exists in every month and is never in the future.
      inspectionDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1)),
      status,
      completedAt: completed ? now : null,
      generalNotes: 'Fiktive Demoprüfung.',
      checklist: createChecklist().map((item) => {
        const problem = problems[item.label];
        if (problem) return { ...item, result: 'Problem', severity: problem[0], problemDescription: problem[1] };
        return { ...item, result: completed || item.category === 'Battery system' ? 'OK' : 'Not checked' };
      }),
    };
  });

  let issueCount = 0;
  await mongoose.connection.transaction(async (session) => {
    const inspections = await Inspection.create(documents, { session, ordered: true });
    const issues = inspections.flatMap(buildIssues);
    await MaintenanceIssue.insertMany(issues, { session });
    issueCount = issues.length;
  });
  return { inspections: documents.length, issues: issueCount };
}
