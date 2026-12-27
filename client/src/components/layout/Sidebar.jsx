import { Activity, Bot, ClipboardCheck, LayoutDashboard, LogOut, Settings, Ship, TriangleAlert, Users } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { label } from '../../utils/labels.js';
import { can } from '../../utils/permissions.js';
import { UserAvatar } from '../users/UserIdentity.jsx';
import Brand from './Brand.jsx';

// Users see only the areas their role may use. An entry without an area is for everyone.
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Übersicht', icon: LayoutDashboard, area: 'dashboard' },
  { to: '/boats', label: 'Boote', icon: Ship, area: 'boats' },
  { to: '/inspections', label: 'Bootsprüfungen', icon: ClipboardCheck, area: 'inspections' },
  { to: '/problems', label: 'Wartungsmängel', icon: TriangleAlert, area: 'problems' },
  { to: '/assistant', label: 'KI-Assistent', icon: Bot, area: 'assistant' },
  { to: '/users', label: 'Benutzer', icon: Users, area: 'users' },
  { to: '/settings', label: 'Einstellungen', icon: Settings, area: 'settings' },
  { to: '/status', label: 'Systemstatus', icon: Activity },
];

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="px-5 pt-6 pb-5 [@media(max-height:40rem)]:py-3">
        <Brand />
      </div>
      <nav aria-label="Hauptmenü" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-1 [scrollbar-width:none]">
        {NAV_ITEMS.filter(({ area }) => !area || can(user, area)).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors pointer-coarse:min-h-11 [@media(max-height:40rem)]:py-2 ${
                isActive ? 'bg-white/12 text-white [&>svg]:text-accent' : 'text-navy-200 hover:bg-white/6 hover:text-white'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-navy-800 px-5 py-4 [@media(max-height:40rem)]:py-2.5">
        <Link to="/settings/profil" onClick={onNavigate} title="Mein Profil" className="group flex min-w-0 flex-1 items-center gap-3">
          {user && <UserAvatar user={user} className="size-9 text-xs ring-2 ring-white/20" />}
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium group-hover:underline">{user?.name}</span>
            <span className="block text-xs text-navy-300">{label(user?.role)}</span>
          </span>
        </Link>
        <button type="button" onClick={logout} aria-label="Abmelden" title="Abmelden" className="rounded-md p-2 text-navy-200 pointer-coarse:p-3.5 hover:bg-navy-800 hover:text-white">
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="border-t border-navy-800 px-5 py-4 text-xs leading-relaxed text-navy-300 [@media(max-height:40rem)]:hidden">
        Kein offizielles Fassmer-Produkt.
      </p>
    </div>
  );
}
