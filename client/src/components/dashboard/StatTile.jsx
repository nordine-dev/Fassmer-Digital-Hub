import { Link } from 'react-router-dom';

export default function StatTile({ label, value, hint, icon: Icon, to }) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2 text-navy-600">
        <span className="min-w-0 text-sm font-medium hyphens-auto">{label}</span>
        <span className="hidden shrink-0 rounded-lg bg-chart-2/10 p-2.5 text-chart-1 sm:block"><Icon size={18} aria-hidden="true" /></span>
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-navy-600">{hint}</p>
    </>
  );
  const style = 'block min-w-0 rounded-xl border border-navy-100 bg-white p-5 shadow-card';
  return to ? <Link to={to} className={`${style} transition hover:border-navy-200 hover:shadow-lift motion-safe:hover:-translate-y-0.5`}>{content}</Link> : <div className={style}>{content}</div>;
}
