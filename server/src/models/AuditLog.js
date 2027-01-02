import mongoose from '../config/mongoose.js';
import { AUDIT_ACTIONS } from './constants.js';

const { ObjectId } = mongoose.Schema.Types;
const fixed = (definition) => ({ ...definition, immutable: true });

const changeSchema = new mongoose.Schema({ field: String, from: String, to: String }, { _id: false });

// Append-only: no route changes or deletes entries. Names are copied, so entries stay readable.
// Passwords and tokens are never written here.
const auditLogSchema = new mongoose.Schema(
  {
    action: fixed({ type: String, required: true, enum: AUDIT_ACTIONS }),
    actor: fixed({ type: ObjectId, ref: 'User', required: true }),
    actorName: fixed({ type: String, required: true }),
    // The changed account. Empty for settings and for deleted inspections and issues, which only leave their name.
    target: fixed({ type: ObjectId, ref: 'User', default: null }),
    targetName: fixed({ type: String, default: '' }),
    changes: fixed({ type: [changeSchema], default: [] }),
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ target: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
