import mongoose from '../config/mongoose.js';
import { LANGUAGES, PAGE_SIZES } from './constants.js';

const text = (maxlength, value = '') => ({ type: String, trim: true, maxlength, default: value });
const flag = (value) => ({ type: Boolean, default: value });
const section = (fields) => ({ type: new mongoose.Schema(fields, { _id: false }), default: () => ({}) });

// One document holds all settings. The defaults apply until an admin saves something.
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ['app'], default: 'app', unique: true },
    company: section({
      name: text(120), street: text(120), postalCode: text(12), city: text(80), country: text(60),
      phone: text(40), email: text(254), website: text(200),
    }),
    report: section({
      title: text(80, 'Prüfbericht'), footer: text(300),
      showLogo: flag(true), showNotes: flag(true), showSignature: flag(true),
    }),
    general: section({
      applicationName: text(40, 'Bootsprüfung'),
      supportContact: text(200),
      pageSize: { type: Number, enum: PAGE_SIZES, default: 10 },
      language: { type: String, enum: LANGUAGES, default: 'de' },
    }),
    security: section({
      registrationOpen: flag(true),
      // null keeps JWT_EXPIRES_IN from server/.env.
      sessionHours: { type: Number, min: 1, max: 24, default: null },
    }),
    // Loaded only on request, because of its size.
    logo: { type: new mongoose.Schema({ data: Buffer, contentType: String }, { _id: false }), default: null, select: false },
    logoUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const Setting = mongoose.model('Setting', settingSchema);
