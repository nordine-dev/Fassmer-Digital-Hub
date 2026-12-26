import mongoose from '../config/mongoose.js';
import { ISSUE_CATEGORIES, ISSUE_EVENTS, ISSUE_SEVERITIES, ISSUE_STATUSES } from './constants.js';

const { ObjectId } = mongoose.Schema.Types;

// Preliminary guidance only. "source" records whether it came from demo mode or a provider.
const aiSuggestionSchema = new mongoose.Schema(
  {
    source: { type: String, required: true },
    summary: { type: String, required: true },
    // No default: suggestions from before this field existed stay exactly as they are.
    possibleCauses: { type: [String], default: undefined },
    preliminaryChecks: { type: [String], default: [] },
    technicianRequired: { type: Boolean, required: true },
    technicianReason: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

// Who did what, and when. Names are copied so the history stays readable.
const eventSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, enum: ISSUE_EVENTS },
    notes: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    at: { type: Date, required: true },
    by: { type: ObjectId, ref: 'User', required: true },
    byName: { type: String, required: true },
  },
  { _id: false },
);

const issueSchema = new mongoose.Schema(
  {
    boat: { type: ObjectId, ref: 'Boat', required: true, index: true },
    inspection: { type: ObjectId, ref: 'Inspection', default: null, index: true },
    reportedBy: { type: ObjectId, ref: 'User', required: true },
    // The technician who works on it.
    assignedTo: { type: ObjectId, ref: 'User', default: null, index: true },
    category: { type: String, required: true, enum: ISSUE_CATEGORIES },
    description: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
    severity: { type: String, enum: ISSUE_SEVERITIES, default: 'Medium' },
    status: { type: String, enum: ISSUE_STATUSES, default: 'Open', index: true },
    // Append-only. The report itself is described by reportedBy and createdAt.
    history: { type: [eventSchema], default: [] },
    aiSuggestion: { type: aiSuggestionSchema, default: null },
  },
  // Two people cannot resolve the same problem at the same moment.
  { timestamps: true, optimisticConcurrency: true },
);

issueSchema.index({ createdAt: -1 });

issueSchema.pre('validate', function requireResolution() {
  if (this.status === 'Resolved' && this.history.at(-1)?.type !== 'Resolved') {
    this.invalidate('status', 'Zu einem behobenen Mangel gehört ein Behebungsvermerk');
  }
});

export const MaintenanceIssue = mongoose.model('MaintenanceIssue', issueSchema);
