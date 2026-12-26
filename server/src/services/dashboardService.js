import { Boat, Inspection, MaintenanceIssue, User } from '../models/index.js';
import { BOAT_STATUSES, ISSUE_CATEGORIES, ISSUE_SEVERITIES, ISSUE_STATUSES, USER_ROLES } from '../models/constants.js';
import { boatScope, inspectionScope, issueScope } from './accessService.js';

const MONTHS = 6;
const countBy = (field) => ({ $group: { _id: field, count: { $sum: 1 } } });

/** Turns aggregation rows into one entry per name, including names with no records. */
const fill = (names, rows) => {
  const counts = new Map(rows.map((row) => [row._id, row.count]));
  return names.map((name) => ({ name, count: counts.get(name) ?? 0 }));
};

/** The last six calendar months in UTC, oldest first, as "YYYY-MM". */
export function recentMonths(now = new Date()) {
  return Array.from({ length: MONTHS }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1 - i), 1)).toISOString().slice(0, 7),
  );
}

const UNRESOLVED = { status: { $ne: 'Resolved' } };

/** Every role gets its own figures. "role" tells the client which view to show. */
export async function getDashboardFor(user) {
  if (user.role === 'technician') return { role: user.role, ...(await getTechnicianData(user)) };
  const [data, extra] = await Promise.all([getFleetData(user), user.role === 'admin' ? getAdminData() : getInspectorData(user)]);
  return { role: user.role, ...data, ...extra };
}

async function getTechnicianData(user) {
  const mine = { assignedTo: user._id };
  const [statusRows, severityRows, issues] = await Promise.all([
    MaintenanceIssue.aggregate([{ $match: mine }, countBy('$status')]),
    MaintenanceIssue.aggregate([{ $match: { ...mine, ...UNRESOLVED } }, countBy('$severity')]),
    MaintenanceIssue.find({ ...mine, ...UNRESOLVED }).select('boat category description severity status createdAt').populate('boat', 'name type').sort({ createdAt: 1 }).limit(6),
  ]);
  return { issuesByStatus: fill(ISSUE_STATUSES, statusRows), issuesBySeverity: fill(ISSUE_SEVERITIES, severityRows), issues };
}

async function getAdminData() {
  const [roleRows, inactive, unassigned] = await Promise.all([
    User.aggregate([{ $match: { active: { $ne: false } } }, countBy('$role')]),
    User.countDocuments({ active: false }),
    MaintenanceIssue.countDocuments({ ...UNRESOLVED, assignedTo: null }),
  ]);
  return { users: { byRole: fill(USER_ROLES, roleRows), inactive }, unassignedProblems: unassigned };
}

async function getInspectorData(user) {
  const [inProgress, completed, problems] = await Promise.all([
    Inspection.countDocuments({ inspector: user._id, status: 'In progress' }),
    Inspection.countDocuments({ inspector: user._id, status: 'Completed' }),
    MaintenanceIssue.countDocuments({ reportedBy: user._id, ...UNRESOLVED }),
  ]);
  return { mine: { inProgress, completed, problems } };
}

/** Boats, inspections and problems the user may see. */
async function getFleetData(user) {
  const months = recentMonths();
  const boats = boatScope(user);
  const [inspections, issues] = await Promise.all([inspectionScope(user), issueScope(user)]);
  const [boatRows, completed, inProgress, issueRows, monthRows, inspectedBoats, recent, problemsResolved] = await Promise.all([
    Boat.aggregate([{ $match: boats }, countBy('$status')]),
    Inspection.countDocuments({ ...inspections, status: 'Completed' }),
    Inspection.countDocuments({ ...inspections, status: 'In progress' }),
    MaintenanceIssue.aggregate([{ $match: { ...issues, ...UNRESOLVED } }, countBy('$category')]),
    Inspection.aggregate([
      { $match: { ...inspections, status: 'Completed', inspectionDate: { $gte: new Date(`${months[0]}-01`) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$inspectionDate' } },
          completed: { $sum: 1 },
          withProblems: { $sum: { $cond: [{ $gt: ['$counts.problem', 0] }, 1, 0] } },
        },
      },
    ]),
    Inspection.distinct('boat', { status: 'Completed' }),
    Inspection.find(inspections).select('-checklist -generalNotes').sort({ updatedAt: -1 }).limit(6),
    MaintenanceIssue.countDocuments({ ...issues, status: 'Resolved' }),
  ]);
  const neverInspected = await Boat.countDocuments({ ...boats, status: { $ne: 'Retired' }, _id: { $nin: inspectedBoats } });

  const boatsByStatus = fill(BOAT_STATUSES, boatRows);
  const problemsByCategory = fill(ISSUE_CATEGORIES, issueRows);
  const sum = (rows) => rows.reduce((total, row) => total + row.count, 0);
  return {
    totals: { boats: sum(boatsByStatus), completed, inProgress, problems: sum(problemsByCategory), problemsResolved, neverInspected },
    boatsByStatus,
    problemsByCategory,
    inspectionsByMonth: months.map((month) => {
      const row = monthRows.find(({ _id }) => _id === month);
      return { month, completed: row?.completed ?? 0, withProblems: row?.withProblems ?? 0 };
    }),
    recent,
  };
}
