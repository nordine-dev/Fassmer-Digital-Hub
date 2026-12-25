// Must match server/src/models/constants.js. The server has the final say.
export const BOAT_TYPES = ['Enclosed lifeboat', 'Free-fall lifeboat', 'Open lifeboat', 'Rescue boat', 'Fast rescue boat', 'Tender'];
export const BOAT_STATUSES = ['In service', 'Under maintenance', 'Out of service', 'Retired'];
export const STATUS_TONES = {
  'In service': 'success',
  'Under maintenance': 'warning',
  'Out of service': 'danger',
  Retired: 'neutral',
};
// Chart colours, always shown together with the label.
export const STATUS_COLORS = {
  'In service': '#059669',
  'Under maintenance': '#f59e0b',
  'Out of service': '#dc2626',
  Retired: '#9fb0d0',
};
