// Must match server/src/models/constants.js (checked by server/tests/sharedOptions.test.js).
export const USER_ROLES = ['inspector', 'technician', 'admin'];
export const AUDIT_ACTIONS = [
  'user.registered', 'user.created', 'user.updated', 'user.roleChanged', 'user.activated', 'user.deactivated', 'user.deleted',
  'user.passwordReset', 'user.passwordChanged', 'user.passwordRecovered', 'user.sessionsEnded', 'settings.updated', 'inspection.deleted', 'issue.deleted',
];
export const LANGUAGES = ['de'];
export const PAGE_SIZES = [10, 25, 50];
