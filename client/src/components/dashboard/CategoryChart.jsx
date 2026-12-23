import { label } from '../../utils/labels.js';

/** Unresolved problems per category, largest first. Every bar carries its value. */
export default function CategoryChart({ categories }) {
  const rows = categories.filter(({ name, count }) => name !== 'Other' || count > 0).sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="mt-5 space-y-3">
      {rows.map(({ name, count }) => (
        <li key={name} className="grid grid-cols-[9.5rem_1fr] items-center gap-3 rounded text-sm hover:bg-navy-50">
          <span className="text-navy-600">{label(name)}</span>
          <span className="flex items-center gap-2 border-l border-navy-200 py-1">
            <span aria-hidden="true" className="h-4 rounded-r bg-navy-600" style={{ width: `${(count / max) * 85}%` }} />
            <span className="font-semibold tabular-nums">{count}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
