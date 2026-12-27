import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { can } from '../../utils/permissions.js';
import AssistantChat from '../ai/AssistantChat.jsx';
import Brand from './Brand.jsx';
import DemoNotice from './DemoNotice.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setMenuOpen(false);
    // Above this width the menu is always visible, for example after turning a tablet.
    const wide = window.matchMedia?.('(min-width: 64rem)');
    const closeOnWide = (event) => event.matches && setMenuOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    wide?.addEventListener('change', closeOnWide);
    document.body.style.overflow = 'hidden'; // the page behind the menu stays still
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      wide?.removeEventListener('change', closeOnWide);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen lg:pl-64">
      <DemoNotice />
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-30 flex items-center gap-2 bg-navy-900 px-2 py-2 text-white shadow-md lg:hidden">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menü öffnen" aria-expanded={menuOpen} className="rounded-md p-3 hover:bg-navy-800">
          <Menu size={22} aria-hidden="true" />
        </button>
        <Brand />
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menü">
          <div className="absolute inset-0 bg-navy-900/60" onClick={() => setMenuOpen(false)} />
          <div className="relative h-dvh w-72 max-w-[85vw]">
            <Sidebar onNavigate={() => setMenuOpen(false)} />
            <button type="button" autoFocus onClick={() => setMenuOpen(false)} aria-label="Menü schließen" className="absolute right-2 top-4 rounded-md [@media(max-height:30rem)]:top-1 p-3 text-white hover:bg-navy-800">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8 sm:pt-8 2xl:max-w-7xl">
        <Outlet />
      </main>
      {can(user, 'assistant') && <AssistantChat key={user._id} />}
    </div>
  );
}
