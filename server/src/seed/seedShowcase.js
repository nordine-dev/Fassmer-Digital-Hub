import crypto from 'node:crypto';
import { createChecklist } from '../config/checklistTemplate.js';
import mongoose from '../config/mongoose.js';
import { Boat, Inspection, MaintenanceIssue, User } from '../models/index.js';
import { hashPassword } from '../services/authService.js';
import { buildIssues, snapshotBoat } from '../services/inspectionService.js';
import { checkPasswords } from './seedDatabase.js';
import { ADMIN, BOATS, INSPECTIONS, USERS } from './showcaseData.js';

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** The same key always gives the same ID, so a second run recognises its own records. */
export const idOf = (key) => new mongoose.Types.ObjectId(crypto.createHash('sha256').update(`showcase:${key}`).digest('hex').slice(0, 24));

function buildChecklist({ status, problems = {}, unchecked = {}, itemNotes = {} }) {
  const [first, second] = createChecklist().map((item) => item.category).filter((category, index, all) => all.indexOf(category) === index);
  return createChecklist().map((item) => {
    const notes = itemNotes[item.label] ?? '';
    const problem = problems[item.label];
    if (problem) return { ...item, result: 'Problem', severity: problem[0], problemDescription: problem[1], notes };
    if (status === 'In progress' ? ![first, second].includes(item.category) : unchecked[item.label]) {
      return { ...item, result: 'Not checked', notes: unchecked[item.label] ?? '' };
    }
    return { ...item, result: 'OK', notes };
  });
}

/** Status and history of one issue, in the same order as the application records them. */
function describeWork({ to, assigned, started, notes = [], resolved } = {}, reportedAt, nameOf) {
  const event = (type, day, text, by) => ({ type, notes: text, at: new Date(reportedAt.getTime() + day * DAY + HOUR), by: idOf(by), byName: nameOf(by) });
  const history = [
    ...(to ? [event('Assigned', assigned, `Zugewiesen an ${nameOf(to)}`, ADMIN)] : []),
    ...(started ? [event('Started', ...started, to)] : []),
    ...notes.map(([day, text]) => event('Note', day, text, to)),
    ...(resolved ? [event('Resolved', ...resolved, to)] : []),
  ];
  return {
    status: resolved ? 'Resolved' : started ? 'In progress' : 'Open',
    assignedTo: to ? idOf(to) : null,
    history,
    updatedAt: history.at(-1)?.at ?? reportedAt,
  };
}

function buildDocuments(now, hashes) {
  const nameOf = (key) => USERS.find((user) => user.key === key).name;
  const created = new Date(now.getTime() - 200 * DAY);
  const stamps = { createdAt: created, updatedAt: created };
  const users = USERS.map(({ key, ...user }) => ({ _id: idOf(key), ...user, passwordHash: hashes[user.role], ...stamps }));
  const boats = BOATS.map(({ key, assignedInspectors, ...boat }) => ({ _id: idOf(key), ...boat, assignedInspectors: assignedInspectors.map(idOf), createdBy: idOf(ADMIN), ...stamps }));

  const inspections = [];
  const issues = [];
  for (const spec of INSPECTIONS) {
    const start = new Date(now.getTime() - spec.daysAgo * DAY);
    const end = new Date(start.getTime() + 2 * HOUR);
    const inspection = {
      _id: idOf(spec.key),
      boat: idOf(spec.boat),
      boatSnapshot: snapshotBoat(BOATS.find((boat) => boat.key === spec.boat)),
      inspector: idOf(spec.by),
      inspectorName: nameOf(spec.by),
      inspectionDate: new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())),
      status: spec.status,
      completedAt: spec.status === 'Completed' ? end : null,
      generalNotes: spec.notes,
      checklist: buildChecklist(spec),
      createdAt: start,
      updatedAt: end,
    };
    inspections.push(inspection);
    if (spec.status !== 'Completed') continue;
    const works = inspection.checklist.filter((item) => item.result === 'Problem').map((item) => spec.problems[item.label][2]);
    const found = [
      ...buildIssues(inspection).map((issue, index) => [issue, works[index]]),
      // The checklist has no engine or cooling area, so these are reported as "Other".
      ...(spec.extra ?? []).map(([severity, description, work]) => [
        { boat: inspection.boat, inspection: inspection._id, reportedBy: inspection.inspector, category: 'Other', description, severity }, work,
      ]),
    ];
    found.forEach(([issue, work], index) => issues.push({ _id: idOf(`${spec.key}/${index}`), ...issue, createdAt: end, ...describeWork(work, end, nameOf) }));
  }
  return { users, boats, inspections, issues };
}

/** Our own records are skipped. The same email or boat ID on a foreign record stops everything. */
async function refuseForeign(model, field, documents, session) {
  const own = new Map(documents.map((document) => [document[field], document._id]));
  const found = await model.find({ [field]: { $in: [...own.keys()] } }).select(field).session(session);
  const foreign = found.find((document) => !document._id.equals(own.get(document[field])));
  if (foreign) throw new Error(`${foreign[field]} gehört bereits zu einem anderen Datensatz. Es wurde nichts geändert.`);
}

/**
 * Adds linked demo users, boats, inspections and issues. May run any number of times:
 * only missing records are added, and existing ones are never changed or deleted.
 */
export async function seedShowcase({ SEED_ADMIN_PASSWORD, SEED_INSPECTOR_PASSWORD }, now = new Date()) {
  checkPasswords({ SEED_ADMIN_PASSWORD, SEED_INSPECTOR_PASSWORD });
  const [admin, staff] = await Promise.all([hashPassword(SEED_ADMIN_PASSWORD), hashPassword(SEED_INSPECTOR_PASSWORD)]);
  const documents = buildDocuments(now, { admin, inspector: staff, technician: staff });
  const models = { users: User, boats: Boat, inspections: Inspection, issues: MaintenanceIssue };
  const added = {};
  // One transaction, so a failure cannot leave half of the data behind.
  await mongoose.connection.transaction(async (session) => {
    await refuseForeign(User, 'email', documents.users, session);
    await refuseForeign(Boat, 'identificationNumber', documents.boats, session);
    for (const [name, model] of Object.entries(models)) {
      const existing = new Set((await model.distinct('_id', { _id: { $in: documents[name].map(({ _id }) => _id) } }).session(session)).map(String));
      const missing = documents[name].filter(({ _id }) => !existing.has(String(_id)));
      if (missing.length > 0) await model.create(missing, { session, ordered: true, timestamps: false });
      added[name] = missing.length;
    }
  });
  return added;
}
