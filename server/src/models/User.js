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
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, json) => {
        delete json.passwordHash;
        delete json.__v;
        return json;
      },
    },
  },
);

export const User = mongoose.model('User', userSchema);
