import { Boat } from '../models/index.js';

/** Boats that are assigned to other inspectors. */
const assignedToOthers = (user) => ({ 'assignedInspectors.0': { $exists: true }, assignedInspectors: { $ne: user._id } });

/** Boats the user may see. Boats without an assignment are open to every inspector. */
export const boatScope = (user) => (user.role === 'admin' ? {} : { $nor: [assignedToOthers(user)] });

/** Records of visible boats, plus the user's own records (named by ownerField). */
async function recordScope(user, ownerField) {
  if (user.role === 'admin') return {};
  const hidden = await Boat.distinct('_id', assignedToOthers(user));
  return hidden.length === 0 ? {} : { $or: [{ boat: { $nin: hidden } }, { [ownerField]: user._id }] };
}

export const inspectionScope = (user) => recordScope(user, 'inspector');

/** Technicians see only the problems assigned to them. */
export const issueScope = async (user) => (user.role === 'technician' ? { assignedTo: user._id } : recordScope(user, 'reportedBy'));
