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
export const ISSUE_STATUS_TONES = { Open: 'warning', 'In progress': 'neutral', Resolved: 'success' };
