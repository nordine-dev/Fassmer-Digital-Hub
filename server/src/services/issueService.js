import { MaintenanceIssue } from '../models/index.js';
import { AppError } from '../utils/AppError.js';

const UNRESOLVED = { status: { $ne: 'Resolved' } };
const SUMMARY_LIMIT = 200;
const withNames = (query) => query.populate('boat', 'name identificationNumber').populate('reportedBy', 'name');

export async function listIssues({ status, severity, category, boat, page, limit }) {
  const filter = { ...(status && { status }), ...(severity && { severity }), ...(category && { category }), ...(boat && { boat }) };
  const [issues, total] = await Promise.all([
    withNames(MaintenanceIssue.find(filter)).select('-aiSuggestion').sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    MaintenanceIssue.countDocuments(filter),
  ]);
  return { issues, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getIssue(id) {
  const issue = await withNames(MaintenanceIssue.findById(id));
  if (!issue) throw new AppError(404, 'Mangel nicht gefunden');
  return issue;
}

/** Admins, and the inspector who reported the problem, may work on it. */
async function getManageable(id, user) {
  const issue = await getIssue(id);
  if (user.role !== 'admin' && !issue.reportedBy?._id.equals(user._id)) {
    throw new AppError(403, 'Nur die Person, die diesen Mangel gemeldet hat, oder die Administration kann dies tun');
  }
  return issue;
}

const addEvent = (issue, type, notes, user) =>
  issue.history.push({ type, notes, at: new Date(), by: user._id, byName: user.name });

export async function resolveIssue(id, notes, user) {
  const issue = await getManageable(id, user);
  if (issue.status === 'Resolved') throw new AppError(409, 'Dieser Mangel ist bereits behoben');
  issue.status = 'Resolved';
  addEvent(issue, 'Resolved', notes, user);
  return issue.save();
}

/** For admins only (enforced by the route). The earlier resolution stays in the history. */
export async function reopenIssue(id, notes, user) {
  const issue = await getIssue(id);
  if (issue.status !== 'Resolved') throw new AppError(409, 'Nur behobene Mängel können wieder geöffnet werden');
  issue.status = 'Open';
  addEvent(issue, 'Reopened', notes, user);
  return issue.save();
}

/** Stores an AI suggestion with the problem. It never changes status or severity. */
export async function suggestForIssue(id, user, ai) {
  const issue = await getManageable(id, user);
  if (issue.status === 'Resolved') throw new AppError(409, 'Dieser Mangel ist bereits behoben');
  const analysis = await ai.analyze({ description: issue.description, category: issue.category });
  if (analysis.status === 'answered') {
    const { source, summary, checks, technicianRequired, technicianReason } = analysis;
    issue.aiSuggestion = { source, summary, preliminaryChecks: checks, technicianRequired, technicianReason };
    await issue.save();
  }
  return { issue, analysis };
}

export async function summarizeOpenIssues({ boat }, ai) {
  const filter = { ...UNRESOLVED, ...(boat && { boat }) };
  const [issues, total] = await Promise.all([
    MaintenanceIssue.find(filter).select('category severity boat').populate('boat', 'name').sort({ createdAt: -1 }).limit(SUMMARY_LIMIT).lean(),
    MaintenanceIssue.countDocuments(filter),
  ]);
  if (total === 0) return { total, included: 0, result: null };
  const result = await ai.summarize(issues.map(({ category, severity, boat: b }) => ({ category, severity, boatName: b?.name ?? 'Unbekannt' })));
  return { total, included: issues.length, result };
}
