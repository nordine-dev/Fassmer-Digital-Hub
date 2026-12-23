import { Activity, Bot, ClipboardCheck, LayoutDashboard, LifeBuoy, LogOut, Ship, TriangleAlert } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { label } from '../../utils/labels.js';

// Entries are added as each feature is built, so there are no dead links.
const NAV_ITEMS = [
  { to: '/dashboard', label: 'Übersicht', icon: LayoutDashboard },
  { to: '/boats', label: 'Boote', icon: Ship },
  { to: '/inspections', label: 'Bootsprüfungen', icon: ClipboardCheck },
  { to: '/problems', label: 'Wartungsmängel', icon: TriangleAlert },
  { to: '/assistant', label: 'KI-Assistent', icon: Bot },
  { to: '/status', label: 'Systemstatus', icon: Activity },
];

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex items-center gap-3 px-5 py-6">
        <LifeBuoy size={28} className="text-sky-300" aria-hidden="true" />
        <div>
          <p className="font-semibold leading-tight">Bootsprüfung</p>
          <p className="text-xs text-navy-300">Prüfung und Instandhaltung</p>
        </div>
      </div>
      <nav aria-label="Hauptmenü" className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-navy-700 text-white' : 'text-navy-200 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-navy-800 px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-navy-300">{label(user?.role)}</p>
        </div>
        <button type="button" onClick={logout} aria-label="Abmelden" title="Abmelden" className="rounded-md p-2 text-navy-200 hover:bg-navy-800 hover:text-white">
          <LogOut size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="border-t border-navy-800 px-5 py-4 text-xs leading-relaxed text-navy-300">
        Unabhängiges Demoprojekt. Kein offizielles Fassmer-Produkt.
      </p>
    </div>
  );
}
