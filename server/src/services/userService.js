import crypto from 'node:crypto';
import mongoose from '../config/mongoose.js';
import { Boat, Inspection, MaintenanceIssue, User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { diff, recordAudit } from './auditService.js';
import { hashPassword } from './authService.js';

/** 96 random bits. Shown to the admin once and never stored in readable form. */
const createTemporaryPassword = () => crypto.randomBytes(12).toString('base64url');

export async function listUsers({ search, role, active, page, limit }) {
  const filter = { ...(role && { role }) };
  // Accounts from before this field existed count as active.
  if (active) filter.active = active === 'true' ? { $ne: false } : false;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { jobTitle: pattern }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return { users, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getUser(id, session = null) {
  const user = await User.findById(id).session(session);
  if (!user) throw new AppError(404, 'Benutzer nicht gefunden');
  return user;
}

/**
 * Runs a user management change and its audit entry together, or neither.
 * It also writes to the acting admin's own record. Two admins who demote or deactivate each other
 * at the same moment therefore conflict, and the second one is refused. Together with the ban on
 * changing oneself, at least one active admin always remains.
 */
async function manage(actor, work) {
  let result;
  await mongoose.connection.transaction(async (session) => {
    const admin = await User.findOneAndUpdate({ _id: actor._id, role: 'admin', active: { $ne: false } }, { adminActionAt: new Date() }, { session, timestamps: false });
    if (!admin) throw new AppError(403, 'Ihr Konto hat dafür keine Berechtigung');
    result = await work(session);
  });
  return result;
}

const refuseSelf = (id, actor, message) => {
  if (actor._id.equals(id)) throw new AppError(409, message);
};

function explainDuplicate(error) {
  if (error.code !== 11000) throw error;
  const message = 'Für diese E-Mail-Adresse besteht bereits ein Konto';
  throw new AppError(409, message, [{ field: 'email', message }]);
}

export async function createUser(values, actor) {
  const temporaryPassword = createTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);
  const user = await manage(actor, async (session) => {
    const [created] = await User.create([{ ...values, passwordHash, mustChangePassword: true }], { session });
    await recordAudit({ action: 'user.created', actor, target: created, changes: diff({}, { email: created.email, role: created.role }) }, session);
    return created;
  }).catch(explainDuplicate);
  return { user, temporaryPassword };
}

export const updateUser = (id, values, actor) =>
  manage(actor, async (session) => {
    const user = await getUser(id, session);
    const changes = diff(user, values);
    if (changes.length === 0) return user;
    await user.set(values).save({ session });
    await recordAudit({ action: 'user.updated', actor, target: user, changes }, session);
    return user;
  }).catch(explainDuplicate);

export function changeRole(id, role, actor) {
  refuseSelf(id, actor, 'Sie können Ihre eigene Rolle nicht ändern');
  return manage(actor, async (session) => {
    const user = await getUser(id, session);
    const changes = diff(user, { role });
    if (changes.length === 0) return user;
    await user.set({ role }).save({ session });
    await recordAudit({ action: 'user.roleChanged', actor, target: user, changes }, session);
    return user;
  });
}

/** Deactivating also ends every session, so reactivating does not revive an old one. */
export function changeStatus(id, active, actor) {
  refuseSelf(id, actor, 'Sie können Ihr eigenes Konto nicht deaktivieren');
  return manage(actor, async (session) => {
    const user = await getUser(id, session);
    if (user.active === active) return user;
    user.set({ active, tokenVersion: user.tokenVersion + 1 });
    await user.save({ session });
    await recordAudit({ action: active ? 'user.activated' : 'user.deactivated', actor, target: user }, session);
    return user;
  });
}

/** Whether a boat, inspection or issue names this account. One query at a time, as a transaction requires. */
async function hasRecords(id, session) {
  const references = [
    [Boat, { $or: [{ createdBy: id }, { assignedInspectors: id }] }],
    [Inspection, { inspector: id }],
    [MaintenanceIssue, { $or: [{ reportedBy: id }, { assignedTo: id }, { 'history.by': id }] }],
  ];
  for (const [model, filter] of references) {
    if (await model.exists(filter).session(session)) return true;
  }
  return false;
}

/** Only accounts without records can be deleted. The audit history stays, because it holds a copy of the name. */
export async function deleteUser(id, actor) {
  refuseSelf(id, actor, 'Sie können Ihr eigenes Konto nicht löschen');
  await manage(actor, async (session) => {
    const user = await getUser(id, session);
    if (await hasRecords(user._id, session)) {
      throw new AppError(409, 'Zu diesem Konto gibt es Boote, Prüfungen oder Wartungsmängel. Deaktivieren Sie das Konto stattdessen.');
    }
    await user.deleteOne({ session });
    await recordAudit({ action: 'user.deleted', actor, target: user, changes: diff({ email: user.email, role: user.role }, { email: '', role: '' }) }, session);
  });
}

export async function resetPassword(id, actor) {
  refuseSelf(id, actor, 'Ändern Sie Ihr eigenes Passwort in den Einstellungen');
  const temporaryPassword = createTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);
  const user = await manage(actor, async (session) => {
    const found = await getUser(id, session);
    found.set({ passwordHash, mustChangePassword: true, tokenVersion: found.tokenVersion + 1 });
    await found.save({ session });
    await recordAudit({ action: 'user.passwordReset', actor, target: found }, session);
    return found;
  });
  return { user, temporaryPassword };
}

/** Accounts that work can be assigned to. */
export async function requireAssignable(ids, role) {
  const users = await User.find({ _id: { $in: ids }, role, active: { $ne: false } }).select('name');
  if (users.length !== new Set(ids.map((id) => id.toLowerCase())).size) {
    throw new AppError(400, role === 'technician' ? 'Wählen Sie einen aktiven Techniker' : 'Wählen Sie nur aktive Prüfer');
  }
  return users;
}
