import { Boat, Inspection, MaintenanceIssue } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { readBoatPhoto } from '../utils/logoFile.js';
import { boatScope } from './accessService.js';
import { requireAssignable } from './userService.js';

export async function listBoats({ search, status, type, page, limit }, user) {
  const filter = { ...boatScope(user), ...(status && { status }), ...(type && { type }) };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { identificationNumber: pattern }, { manufacturer: pattern }];
  }
  const [boats, total] = await Promise.all([
    Boat.find(filter).sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Boat.countDocuments(filter),
  ]);
  return { boats, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getBoat(id, user) {
  const boat = await Boat.findOne({ _id: id, ...boatScope(user) }).populate('createdBy assignedInspectors', 'name');
  if (!boat) throw new AppError(404, 'Boot nicht gefunden');
  return boat;
}

/** Without a photo in the data, the stored one stays as it is. */
const toFields = ({ photo, ...data }) =>
  photo === undefined ? data : { ...data, photo: photo && readBoatPhoto(photo), photoUpdatedAt: photo ? new Date() : null };

export async function getBoatPhoto(id, user) {
  const boat = await Boat.findOne({ _id: id, ...boatScope(user) }).select('+photo');
  if (!boat?.photo) throw new AppError(404, 'Foto nicht gefunden');
  return boat.photo;
}

export const createBoat = async (data, user) => Boat.create({ ...toFields(data), createdBy: user._id });

export async function updateBoat(id, data, user) {
  const boat = await getBoat(id, user);
  boat.set(toFields(data));
  return boat.save();
}

/** For admins only (enforced by the route). An empty list opens the boat to every inspector. */
export async function assignInspectors(id, inspectorIds, user) {
  const boat = await getBoat(id, user);
  boat.assignedInspectors = await requireAssignable(inspectorIds, 'inspector');
  await boat.save();
  return getBoat(id, user);
}

/** Boats with history are kept, so inspection records never lose their boat. */
export async function deleteBoat(id, user) {
  const boat = await getBoat(id, user);
  const [inspection, issue] = await Promise.all([Inspection.exists({ boat: id }), MaintenanceIssue.exists({ boat: id })]);
  if (inspection || issue) {
    throw new AppError(409, 'Zu diesem Boot gibt es Prüfungen oder Wartungsmängel. Setzen Sie den Status stattdessen auf „Ausgemustert“.');
  }
  await boat.deleteOne();
}
