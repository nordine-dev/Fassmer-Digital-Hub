import { LifeBuoy } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

/** Frame for pages that are visible without signing in. */
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy-900 px-4 py-4 text-white sm:px-8">
        <Link to="/" className="inline-flex items-center gap-3 font-semibold">
          <LifeBuoy size={24} className="text-sky-300" aria-hidden="true" />
          Bootsprüfung
        </Link>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-8">
        <Outlet />
      </main>
      <footer className="flex flex-wrap justify-between gap-2 px-4 py-5 text-xs text-navy-600 sm:px-8">
        <span>Unabhängiges Demoprojekt. Kein offizielles Fassmer-Produkt.</span>
        <Link to="/status" className="underline">Systemstatus</Link>
      </footer>
    </div>
  );
}
