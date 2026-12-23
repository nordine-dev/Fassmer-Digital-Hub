import { Boat, Inspection, MaintenanceIssue } from '../models/index.js';
import { BOAT_STATUSES, ISSUE_CATEGORIES } from '../models/constants.js';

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

export async function getDashboardData() {
  const months = recentMonths();
  const unresolved = { status: { $ne: 'Resolved' } };
  const [boatRows, completed, inProgress, issueRows, monthRows, inspectedBoats, recent, problemsResolved] = await Promise.all([
    Boat.aggregate([countBy('$status')]),
    Inspection.countDocuments({ status: 'Completed' }),
    Inspection.countDocuments({ status: 'In progress' }),
    MaintenanceIssue.aggregate([{ $match: unresolved }, countBy('$category')]),
    Inspection.aggregate([
      { $match: { status: 'Completed', inspectionDate: { $gte: new Date(`${months[0]}-01`) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$inspectionDate' } },
          completed: { $sum: 1 },
          withProblems: { $sum: { $cond: [{ $gt: ['$counts.problem', 0] }, 1, 0] } },
        },
      },
    ]),
    Inspection.distinct('boat', { status: 'Completed' }),
    Inspection.find().select('-checklist -generalNotes').sort({ updatedAt: -1 }).limit(6),
    MaintenanceIssue.countDocuments({ status: 'Resolved' }),
  ]);
  const neverInspected = await Boat.countDocuments({ status: { $ne: 'Retired' }, _id: { $nin: inspectedBoats } });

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
