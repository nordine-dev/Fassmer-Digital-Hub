import { Link } from 'react-router-dom';

export default function StatTile({ label, value, hint, icon: Icon, to }) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2 text-navy-600">
        <span className="min-w-0 text-sm font-medium hyphens-auto">{label}</span>
        <Icon size={18} aria-hidden="true" className="shrink-0" />
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-navy-600">{hint}</p>
    </>
  );
  const style = 'block min-w-0 border border-t-4 border-navy-100 border-t-accent bg-white p-5';
  return to ? <Link to={to} className={`${style} transition-colors hover:border-navy-900`}>{content}</Link> : <div className={style}>{content}</div>;
}
