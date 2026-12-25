import { AuditLog } from '../models/AuditLog.js';

const text = (value) => (value === null || value === undefined ? '' : String(value));

/** The fields that differ between two plain objects. */
export const diff = (before, after) =>
  Object.keys(after)
    .filter((field) => text(before[field]) !== text(after[field]))
    .map((field) => ({ field, from: text(before[field]), to: text(after[field]) }));

/** Written in the same transaction as the change, so neither exists without the other. */
export const recordAudit = ({ action, actor, target, changes = [] }, session) =>
  AuditLog.create([{ action, actor: actor._id, actorName: actor.name, target: target?._id ?? null, targetName: target?.name ?? '', changes }], { session });

export async function listAudit({ target, action, page, limit }) {
  const filter = { ...(target && { target }), ...(action && { action }) };
  const [entries, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  return { entries, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
