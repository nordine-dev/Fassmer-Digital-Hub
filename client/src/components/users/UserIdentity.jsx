import { ClipboardCheck, ShieldCheck, Wrench } from 'lucide-react';
import { label } from '../../utils/labels.js';

const ROLES = {
  admin: { icon: ShieldCheck, avatar: 'bg-navy-900 text-white' },
  inspector: { icon: ClipboardCheck, avatar: 'bg-sky-100 text-sky-900' },
  technician: { icon: Wrench, avatar: 'bg-amber-100 text-amber-900' },
};

const initials = (name) => {
  const parts = name.trim().split(/\s+/);
  return [parts[0], parts.length > 1 ? parts.at(-1) : ''].map((part) => [...part][0] ?? '').join('').toUpperCase();
};

/** Initials instead of a portrait. Decorative: the name always stands beside it. */
export function UserAvatar({ user, className = 'size-9 text-xs' }) {
  return <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${ROLES[user.role]?.avatar ?? 'bg-navy-100 text-navy-800'} ${className}`}>{initials(user.name)}</span>;
}

export function RoleLabel({ role }) {
  const Icon = ROLES[role]?.icon;
  return (
    <span className="inline-flex items-center gap-2">
      {Icon && <Icon size={16} aria-hidden="true" className="shrink-0 text-sky-700" />}
      {label(role)}
    </span>
  );
}
