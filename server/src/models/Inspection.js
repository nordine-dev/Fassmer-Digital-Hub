import mongoose from '../config/mongoose.js';
import { CATEGORIES, CHECK_RESULTS, INSPECTION_OUTCOMES, INSPECTION_STATUSES, ISSUE_SEVERITIES } from './constants.js';

const { ObjectId } = mongoose.Schema.Types;

const checklistItemSchema = new mongoose.Schema({
  category: { type: String, required: true, enum: CATEGORIES },
  label: { type: String, required: true, trim: true, maxlength: 200 },
  result: { type: String, enum: CHECK_RESULTS, default: 'Not checked' },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
  // Used only while the result is "Problem".
  problemDescription: { type: String, trim: true, maxlength: 2000, default: '' },
  severity: { type: String, enum: [...ISSUE_SEVERITIES, null], default: null },
});

// Copy of the boat's details at inspection time, so later edits do not alter old reports.
const boatSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    identificationNumber: { type: String, required: true },
    type: { type: String, required: true },
    manufacturer: { type: String, required: true },
    yearOfManufacture: { type: Number, required: true },
  },
  { _id: false },
);

const inspectionSchema = new mongoose.Schema(
  {
    boat: { type: ObjectId, ref: 'Boat', required: true },
    boatSnapshot: { type: boatSnapshotSchema, required: true },
    inspector: { type: ObjectId, ref: 'User', required: true },
    inspectorName: { type: String, required: true, trim: true },
    inspectionDate: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: INSPECTION_STATUSES, default: 'In progress', index: true },
    outcome: { type: String, enum: INSPECTION_OUTCOMES, default: 'Incomplete' },
    checklist: {
      type: [checklistItemSchema],
      validate: [(items) => items.length > 0, 'Eine Prüfung benötigt mindestens einen Prüfpunkt'],
    },
    // Totals per result, kept up to date below so lists need not load the checklist.
    counts: {
      ok: { type: Number, default: 0 },
      problem: { type: Number, default: 0 },
      notChecked: { type: Number, default: 0 },
    },
    generalNotes: { type: String, trim: true, maxlength: 5000, default: '' },
    completedAt: { type: Date, default: null },
  },
  // Two saves based on the same version cannot silently overwrite each other.
  { timestamps: true, optimisticConcurrency: true },
);

inspectionSchema.index({ boat: 1, inspectionDate: -1 });
inspectionSchema.index({ updatedAt: -1 });
// The database itself guarantees at most one open inspection per boat.
inspectionSchema.index({ boat: 1, status: 1 }, { unique: true, partialFilterExpression: { status: 'In progress' } });

function decideOutcome(status, counts) {
  if (status !== 'Completed') return 'Incomplete';
  if (counts.problem > 0) return 'Problems reported';
  return counts.notChecked > 0 ? 'Incomplete' : 'No problems reported';
}

inspectionSchema.pre('validate', function deriveFields() {
  for (const item of this.checklist) {
    if (item.result === 'Problem') {
      item.severity ??= 'Medium';
    } else {
      item.problemDescription = '';
      item.severity = null;
    }
  }
  const count = (result) => this.checklist.filter((item) => item.result === result).length;
  this.counts = { ok: count('OK'), problem: count('Problem'), notChecked: count('Not checked') };
  this.outcome = decideOutcome(this.status, this.counts);
});

// Drafts may be unfinished. These rules apply once an inspection is completed.
inspectionSchema.pre('validate', function requireExplanations() {
  if (this.status !== 'Completed') return;
  this.checklist.forEach((item, index) => {
    if (item.result === 'Problem' && item.problemDescription.length < 5) {
      this.invalidate(`checklist.${index}.problemDescription`, 'Beschreiben Sie den Mangel (mindestens 5 Zeichen)');
    }
    if (item.result === 'Not checked' && !item.notes) {
      this.invalidate(`checklist.${index}.notes`, 'Begründen Sie, warum dieser Punkt nicht geprüft wurde');
    }
  });
});

export const Inspection = mongoose.model('Inspection', inspectionSchema);
