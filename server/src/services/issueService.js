import mongoose from '../config/mongoose.js';
import { MaintenanceIssue } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { CATEGORY_LABELS } from '../utils/labels.js';
import { issueScope } from './accessService.js';
import { recordAudit } from './auditService.js';
import { requireAssignable } from './userService.js';

const UNRESOLVED = { status: { $ne: 'Resolved' } };
const SUMMARY_LIMIT = 200;
const withNames = (query) => query.populate('boat', 'name identificationNumber type').populate('reportedBy assignedTo', 'name');

export async function listIssues({ status, severity, category, boat, assigned, page, limit }, user) {
  const filter = { ...(assigned === 'none' && { assignedTo: null }), ...(await issueScope(user)), ...(status && { status }), ...(severity && { severity }), ...(category && { category }), ...(boat && { boat }) };
  const [issues, total] = await Promise.all([
    withNames(MaintenanceIssue.find(filter)).select('-aiSuggestion').sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    MaintenanceIssue.countDocuments(filter),
  ]);
  return { issues, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getIssue(id, user) {
  const issue = await withNames(MaintenanceIssue.findOne({ _id: id, ...(await issueScope(user)) }));
  if (!issue) throw new AppError(404, 'Mangel nicht gefunden');
  return issue;
}

/** Admins, the inspector who reported the problem and the assigned technician may work on it. */
function canManage(issue, user) {
  if (user.role === 'admin') return true;
  const owner = user.role === 'technician' ? issue.assignedTo : issue.reportedBy;
  return Boolean(owner?._id.equals(user._id));
}

async function getManageable(id, user) {
  const issue = await getIssue(id, user);
  if (!canManage(issue, user)) {
    throw new AppError(403, 'Nur die Person, die diesen Mangel gemeldet hat, der zugewiesene Techniker oder die Administration kann dies tun');
  }
  return issue;
}

const addEvent = (issue, type, notes, user) =>
  issue.history.push({ type, notes, at: new Date(), by: user._id, byName: user.name });

async function getUnresolved(id, user) {
  const issue = await getManageable(id, user);
  if (issue.status === 'Resolved') throw new AppError(409, 'Dieser Mangel ist bereits behoben');
  return issue;
}

/** For admins only (enforced by the route). null removes the assignment. */
export async function assignIssue(id, technicianId, user) {
  const issue = await getUnresolved(id, user);
  if ((issue.assignedTo?.id ?? null) === (technicianId?.toLowerCase() ?? null)) return issue;
  const [technician = null] = technicianId ? await requireAssignable([technicianId], 'technician') : [];
  issue.assignedTo = technician;
  addEvent(issue, technician ? 'Assigned' : 'Unassigned', technician ? `Zugewiesen an ${technician.name}` : 'Zuweisung aufgehoben', user);
  return issue.save();
}

/** Marks the repair as started. */
export async function startRepair(id, notes, user) {
  const issue = await getUnresolved(id, user);
  if (issue.status === 'In progress') throw new AppError(409, 'Dieser Mangel ist bereits in Bearbeitung');
  issue.status = 'In progress';
  addEvent(issue, 'Started', notes, user);
  return issue.save();
}

export async function addNote(id, notes, user) {
  const issue = await getUnresolved(id, user);
  addEvent(issue, 'Note', notes, user);
  return issue.save();
}

export async function resolveIssue(id, notes, user) {
  const issue = await getUnresolved(id, user);
  issue.status = 'Resolved';
  addEvent(issue, 'Resolved', notes, user);
  return issue.save();
}

/** For admins only (enforced by the route). The earlier resolution stays in the history. */
export async function reopenIssue(id, notes, user) {
  const issue = await getIssue(id, user);
  if (issue.status !== 'Resolved') throw new AppError(409, 'Nur behobene Mängel können wieder geöffnet werden');
  issue.status = 'Open';
  addEvent(issue, 'Reopened', notes, user);
  return issue.save();
}

/** Deletes a problem with its history and leaves an audit entry, or does neither. For admins only (enforced by the route). */
export async function deleteIssue(id, user) {
  const issue = await getIssue(id, user);
  const day = issue.createdAt.toISOString().slice(0, 10).split('-').reverse().join('.');
  const name = `${issue.boat?.name ?? 'Unbekannt'}, ${CATEGORY_LABELS[issue.category]}, gemeldet am ${day}`;
  await mongoose.connection.transaction(async (session) => {
    const { deletedCount } = await MaintenanceIssue.deleteOne({ _id: issue._id }, { session });
    if (deletedCount === 0) throw new AppError(404, 'Mangel nicht gefunden');
    await recordAudit({ action: 'issue.deleted', actor: user, target: { name } }, session);
  });
}

/** Stores an AI suggestion with the problem. It never changes status or severity. */
export async function suggestForIssue(id, user, ai) {
  const issue = await getUnresolved(id, user);
  const analysis = await ai.analyze({ description: issue.description, category: issue.category });
  if (analysis.status === 'answered') {
    const { source, summary, possibleCauses, checks, technicianRequired, technicianReason } = analysis;
    issue.aiSuggestion = { source, summary, possibleCauses, preliminaryChecks: checks, technicianRequired, technicianReason };
    await issue.save();
  }
  return { issue, analysis };
}

export async function summarizeOpenIssues({ boat }, user, ai) {
  const filter = { ...(await issueScope(user)), ...UNRESOLVED, ...(boat && { boat }) };
  const [issues, total] = await Promise.all([
    MaintenanceIssue.find(filter).select('category severity boat').populate('boat', 'name').sort({ createdAt: -1 }).limit(SUMMARY_LIMIT).lean(),
    MaintenanceIssue.countDocuments(filter),
  ]);
  if (total === 0) return { total, included: 0, result: null };
  const result = await ai.summarize(issues.map(({ category, severity, boat: b }) => ({ category, severity, boatName: b?.name ?? 'Unbekannt' })));
  return { total, included: issues.length, result };
}
