import mongoose from '../config/mongoose.js';
import { BOAT_STATUSES, BOAT_TYPES } from './constants.js';

const boatSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    identificationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-Z0-9][A-Z0-9-]{2,29}$/, 'Verwenden Sie 3 bis 30 Buchstaben, Ziffern oder Bindestriche'],
    },
    type: { type: String, required: true, enum: BOAT_TYPES },
    manufacturer: { type: String, required: true, trim: true, maxlength: 100 },
    yearOfManufacture: {
      type: Number,
      required: true,
      min: 1950,
      validate: {
        validator: (year) => Number.isInteger(year) && year <= new Date().getFullYear() + 1,
        message: 'Geben Sie eine ganze Jahreszahl ein, höchstens das nächste Jahr',
      },
    },
    status: { type: String, enum: BOAT_STATUSES, default: 'In service', index: true },
    // While empty, every inspector sees the boat. Otherwise only these inspectors and admins do.
    assignedInspectors: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
    // Loaded only on request, because of its size.
    photo: { type: new mongoose.Schema({ data: Buffer, contentType: String }, { _id: false }), default: null, select: false },
    photoUpdatedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    // A boat that was just saved still holds its photo. Answers never include it.
    toJSON: {
      transform: (_doc, boat) => {
        delete boat.photo;
        return boat;
      },
    },
  },
);

export const Boat = mongoose.model('Boat', boatSchema);
