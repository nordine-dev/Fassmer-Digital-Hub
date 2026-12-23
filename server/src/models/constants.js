// Shared vocabularies, so models and request validators cannot drift apart.
export const USER_ROLES = ['inspector', 'admin'];

export const BOAT_TYPES = ['Enclosed lifeboat', 'Free-fall lifeboat', 'Open lifeboat', 'Rescue boat', 'Fast rescue boat', 'Tender'];
export const BOAT_STATUSES = ['In service', 'Under maintenance', 'Out of service', 'Retired'];

export const CATEGORIES = [
  'Battery system',
  'Emergency lighting',
  'Doors and hatches',
  'Safety equipment',
  'Communication equipment',
  'Hull visual inspection',
];
export const CHECK_RESULTS = ['OK', 'Problem', 'Not checked'];
export const INSPECTION_STATUSES = ['In progress', 'Completed'];
// Describes what was reported. Deliberately never states that a boat is safe.
export const INSPECTION_OUTCOMES = ['Incomplete', 'No problems reported', 'Problems reported'];

export const ISSUE_CATEGORIES = [...CATEGORIES, 'Other'];
export const ISSUE_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const ISSUE_STATUSES = ['Open', 'In progress', 'Resolved'];
export const ISSUE_EVENTS = ['Resolved', 'Reopened'];
