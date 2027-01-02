import { createChecklist } from '../config/checklistTemplate.js';
import mongoose from '../config/mongoose.js';
import { Boat, Inspection, MaintenanceIssue } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { boatScope, inspectionScope } from './accessService.js';
import { recordAudit } from './auditService.js';

export const snapshotBoat = ({ name, identificationNumber, type, manufacturer, yearOfManufacture }) => ({
  name, identificationNumber, type, manufacturer, yearOfManufacture,
});

/** One maintenance issue per reported problem. */
export const buildIssues = (inspection) =>
  inspection.checklist
    .filter((item) => item.result === 'Problem')
    .map((item) => ({
      boat: inspection.boat,
      inspection: inspection._id,
      reportedBy: inspection.inspector,
      category: item.category,
      description: `${item.label}: ${item.problemDescription}`.slice(0, 2000),
      severity: item.severity,
    }));

export async function listInspections({ boat, status, outcome, page, limit }, user) {
  const filter = { ...(await inspectionScope(user)), ...(boat && { boat }), ...(status && { status }), ...(outcome && { outcome }) };
  const [inspections, total] = await Promise.all([
    Inspection.find(filter).select('-checklist -generalNotes').sort({ inspectionDate: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Inspection.countDocuments(filter),
  ]);
  return { inspections, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getInspection(id, user, session = null) {
  const inspection = await Inspection.findOne({ _id: id, ...(await inspectionScope(user)) }).session(session);
  if (!inspection) throw new AppError(404, 'Prüfung nicht gefunden');
  return inspection;
}

/** Loads an inspection for changing it: it must be open, and belong to the user unless they are an admin. */
async function getEditable(id, user, session) {
  const inspection = await getInspection(id, user, session);
  if (user.role !== 'admin' && !inspection.inspector.equals(user._id)) {
    throw new AppError(403, 'Nur die Person, die diese Prüfung begonnen hat, oder die Administration kann sie ändern');
  }
  if (inspection.status === 'Completed') throw new AppError(409, 'Abgeschlossene Prüfungen können nicht geändert werden');
  return inspection;
}

export async function startInspection({ boatId, inspectionDate }, user) {
  const boat = await Boat.findOne({ _id: boatId, ...boatScope(user) });
  if (!boat) throw new AppError(404, 'Boot nicht gefunden');
  if (boat.status === 'Retired') throw new AppError(409, 'Ausgemusterte Boote können nicht geprüft werden');
  try {
    return await Inspection.create({
      boat: boat._id,
      boatSnapshot: snapshotBoat(boat),
      inspector: user._id,
      inspectorName: user.name,
      inspectionDate,
      checklist: createChecklist(),
    });
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, 'Für dieses Boot ist bereits eine Prüfung in Bearbeitung');
    throw error;
  }
}

export async function saveProgress(id, { generalNotes, items }, user) {
  const inspection = await getEditable(id, user);
  const updates = new Map(items.map(({ id: itemId, ...values }) => [itemId.toLowerCase(), values]));
  const complete = updates.size === items.length && items.length === inspection.checklist.length;
  if (!complete || inspection.checklist.some((item) => !updates.has(item.id))) {
    throw new AppError(400, 'Die Checkliste passt nicht zu dieser Prüfung');
  }
  // Only results and texts can change. Categories and labels come from the template.
  inspection.checklist.forEach((item) => item.set(updates.get(item.id)));
  inspection.generalNotes = generalNotes;
  return inspection.save();
}

/** Completes an inspection and creates its issues together, or does neither. */
export async function completeInspection(id, user) {
  let result;
  await mongoose.connection.transaction(async (session) => {
    const inspection = await getEditable(id, user, session);
    inspection.status = 'Completed';
    inspection.completedAt = new Date();
    result = await inspection.save({ session });
    const issues = buildIssues(inspection);
    if (issues.length > 0) await MaintenanceIssue.insertMany(issues, { session });
  });
  return result;
}

/** Deletes a completed inspection with its issues and leaves an audit entry, or does nothing. For admins only (enforced by the route). */
export async function deleteCompletedInspection(id, user) {
  await mongoose.connection.transaction(async (session) => {
    const inspection = await getInspection(id, user, session);
    if (inspection.status !== 'Completed') throw new AppError(409, 'Diese Prüfung ist noch nicht abgeschlossen. Verwerfen Sie sie stattdessen.');
    await MaintenanceIssue.deleteMany({ inspection: inspection._id }, { session });
    await inspection.deleteOne({ session });
    const day = inspection.inspectionDate.toISOString().slice(0, 10).split('-').reverse().join('.');
    await recordAudit({ action: 'inspection.deleted', actor: user, target: { name: `${inspection.boatSnapshot.name}, ${day}, ${inspection.inspectorName}` } }, session);
  });
}

/** Discards an unfinished inspection. The status filter protects one completed a moment ago. */
export async function discardInspection(id, user) {
  const inspection = await getEditable(id, user);
  const { deletedCount } = await Inspection.deleteOne({ _id: inspection._id, status: 'In progress' });
  if (deletedCount === 0) throw new AppError(409, 'Abgeschlossene Prüfungen können nicht geändert werden');
}
