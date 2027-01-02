import { Activity, Building2, FileText, History, KeyRound, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Navigate, NavLink, useParams } from 'react-router-dom';
import { ProfileSection, SecuritySection } from '../components/settings/AccountSections.jsx';
import AuditSection from '../components/settings/AuditSection.jsx';
import StatusSection from '../components/settings/StatusSection.jsx';
import { AccessSection, CompanySection, GeneralSection, ReportSection } from '../components/settings/SystemSections.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { can } from '../utils/permissions.js';

const SECTIONS = [
  { path: 'profil', label: 'Mein Profil', icon: UserRound, content: ProfileSection },
  { path: 'sicherheit', label: 'Passwort und Sicherheit', icon: KeyRound, content: SecuritySection },
  { path: 'unternehmen', label: 'Unternehmen', icon: Building2, content: CompanySection, system: true },
  { path: 'berichte', label: 'Prüfberichte', icon: FileText, content: ReportSection, system: true },
  { path: 'allgemein', label: 'Allgemein und Sprache', icon: SlidersHorizontal, content: GeneralSection, system: true },
  { path: 'zugang', label: 'Zugang', icon: ShieldCheck, content: AccessSection, system: true },
  { path: 'protokoll', label: 'Änderungsprotokoll', icon: History, content: AuditSection, system: true },
  { path: 'systemstatus', label: 'Systemstatus', icon: Activity, content: StatusSection },
];

export default function SettingsPage() {
  const { section } = useParams();
  const { user } = useAuth();
  const sections = SECTIONS.filter(({ system }) => !system || can(user, 'systemSettings'));
  const current = sections.find(({ path }) => path === section);
  const nav = useRef(null);
  // On phones the sections scroll sideways: keep the open one in view.
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [current?.path]);
  if (!current) return <Navigate to="/settings/profil" replace />;
  const Content = current.content;
  return (
    <>
      <PageHeader title="Einstellungen" intro={can(user, 'systemSettings') ? 'Ihr Konto und die Vorgaben für die gesamte Anwendung.' : 'Ihr Konto und Ihre Sicherheit.'} />
      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[14rem_1fr]">
        <nav ref={nav} aria-label="Einstellungen" className="-mx-4 flex min-w-0 gap-1 self-start overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col">
          {sections.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={`/settings/${path}`} className={({ isActive }) => `flex shrink-0 items-center gap-2.5 rounded-lg whitespace-nowrap pointer-coarse:min-h-11 px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-white text-navy-900 shadow-card [&>svg]:text-chart-1' : 'text-navy-600 hover:bg-white hover:text-navy-900'}`}>
              <Icon size={17} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0 space-y-6"><Content key={current.path} /></div>
      </div>
    </>
  );
}
