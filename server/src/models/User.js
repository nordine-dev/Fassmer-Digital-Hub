import mongoose from '../config/mongoose.js';
import { USER_ROLES } from './constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Geben Sie eine gültige E-Mail-Adresse ein'],
    },
    // Excluded from queries by default; login must request it explicitly.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'inspector' },
    phone: { type: String, trim: true, maxlength: 40, default: '' },
    jobTitle: { type: String, trim: true, maxlength: 80, default: '' },
    // Accounts with records are deactivated instead of deleted, so records keep their author.
    active: { type: Boolean, default: true },
    // Set with a temporary password: only the password can be changed until then.
    mustChangePassword: { type: Boolean, default: false },
    // Open "forgot password" link. Holds only a hash, never the token itself.
    passwordReset: { type: new mongoose.Schema({ tokenHash: String, expiresAt: Date }, { _id: false }), select: false },
    lastLoginAt: { type: Date, default: null },
    // Part of every token. Raising it ends all earlier sessions.
    tokenVersion: { type: Number, default: 0 },
    // Written by every user management action, so two admins cannot demote each other at once.
    adminActionAt: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, json) => {
        delete json.passwordHash;
        delete json.tokenVersion;
        delete json.passwordReset;
        delete json.adminActionAt;
        delete json.__v;
        return json;
      },
    },
  },
);

export const User = mongoose.model('User', userSchema);
