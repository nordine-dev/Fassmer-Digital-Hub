// Must match server/src/models/constants.js. The server has the final say.
export const BOAT_TYPES = ['Enclosed lifeboat', 'Free-fall lifeboat', 'Open lifeboat', 'Rescue boat', 'Fast rescue boat', 'Tender'];
export const BOAT_STATUSES = ['In service', 'Under maintenance', 'Out of service', 'Retired'];
export const STATUS_TONES = {
  'In service': 'success',
  'Under maintenance': 'warning',
  'Out of service': 'danger',
  Retired: 'neutral',
};
