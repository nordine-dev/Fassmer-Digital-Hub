import StatusBadge from '../ui/StatusBadge.jsx';

export default function UserStatusBadge({ user }) {
  if (!user.active) return <StatusBadge tone="danger">Deaktiviert</StatusBadge>;
  return user.mustChangePassword ? <StatusBadge tone="warning">Passwort offen</StatusBadge> : <StatusBadge tone="success">Aktiv</StatusBadge>;
}
