// Must match server/src/models/constants.js (checked by server/tests/sharedOptions.test.js).
export const CHECK_RESULTS = ['OK', 'Problem', 'Not checked'];
export const ISSUE_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const INSPECTION_STATUSES = ['In progress', 'Completed'];
export const INSPECTION_OUTCOMES = ['Incomplete', 'No problems reported', 'Problems reported'];

export const OUTCOME_TONES = {
  Incomplete: 'warning',
  'No problems reported': 'success',
  'Problems reported': 'danger',
};
export const RESULT_TONES = { OK: 'success', Problem: 'danger', 'Not checked': 'neutral' };
