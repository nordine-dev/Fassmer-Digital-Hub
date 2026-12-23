import { Boat, Inspection, MaintenanceIssue } from '../models/index.js';
import { AppError } from '../utils/AppError.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listBoats({ search, status, type, page, limit }) {
  const filter = { ...(status && { status }), ...(type && { type }) };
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

export async function getBoat(id) {
  const boat = await Boat.findById(id).populate('createdBy', 'name');
  if (!boat) throw new AppError(404, 'Boot nicht gefunden');
  return boat;
}

export const createBoat = (data, user) => Boat.create({ ...data, createdBy: user._id });

export async function updateBoat(id, data) {
  const boat = await getBoat(id);
  boat.set(data);
  return boat.save();
}

/** Boats with history are kept, so inspection records never lose their boat. */
export async function deleteBoat(id) {
  const boat = await getBoat(id);
  const [inspection, issue] = await Promise.all([Inspection.exists({ boat: id }), MaintenanceIssue.exists({ boat: id })]);
  if (inspection || issue) {
    throw new AppError(409, 'Zu diesem Boot gibt es Prüfungen oder Wartungsmängel. Setzen Sie den Status stattdessen auf „Ausgemustert“.');
  }
  await boat.deleteOne();
}
