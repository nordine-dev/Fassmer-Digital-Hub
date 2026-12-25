// Decides what the interface shows. The API enforces the same rules (server/src/routes/index.js).
const STAFF = ['admin', 'inspector'];
const EVERYONE = ['admin', 'inspector', 'technician'];

export const ACCESS = {
  dashboard: EVERYONE,
  boats: STAFF,
  inspections: STAFF,
  problems: EVERYONE,
  assistant: STAFF,
  users: ['admin'],
  settings: EVERYONE,
  systemSettings: ['admin'],
};

export const can = (user, area) => Boolean(user && ACCESS[area]?.includes(user.role));

/** Admins, the inspector who reported the problem and the assigned technician may work on it. */
export function canWorkOnIssue(user, issue) {
  if (user.role === 'admin') return true;
  return (user.role === 'technician' ? issue.assignedTo : issue.reportedBy)?._id === user._id;
}
