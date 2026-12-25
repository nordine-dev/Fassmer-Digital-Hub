// Must match server/src/models/constants.js (checked by server/tests/sharedOptions.test.js).
export const ISSUE_CATEGORIES = [
  'Battery system',
  'Emergency lighting',
  'Doors and hatches',
  'Safety equipment',
  'Communication equipment',
  'Hull visual inspection',
  'Other',
];

export const ISSUE_STATUSES = ['Open', 'In progress', 'Resolved'];

export const SEVERITY_TONES = { Low: 'neutral', Medium: 'warning', High: 'danger', Critical: 'danger' };
// Chart colours, always shown together with the label.
export const SEVERITY_COLORS = { Low: '#9fb0d0', Medium: '#f59e0b', High: '#dc2626', Critical: '#7f1d1d' };
export const ISSUE_STATUS_TONES = { Open: 'warning', 'In progress': 'neutral', Resolved: 'success' };
