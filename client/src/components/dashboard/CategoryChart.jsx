import { Link } from 'react-router-dom';
import { label } from '../../utils/labels.js';

/** Unresolved problems per category, largest first. Every bar carries its value and opens the list. */
export default function CategoryChart({ categories }) {
  const rows = categories.filter(({ name, count }) => name !== 'Other' || count > 0).sort((a, b) => b.count - a.count);
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="mt-4 space-y-1">
      {rows.map(({ name, count }) => (
        <li key={name}>
          <Link to={`/problems?category=${encodeURIComponent(name)}`} className="-mx-2 block rounded-md px-2 py-1.5 text-sm hover:bg-navy-50">
            <span className="flex justify-between gap-3">
              <span className="text-navy-700">{label(name)}</span>
              <span className="font-semibold tabular-nums">{count}</span>
            </span>
            <span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-navy-50">
              {count > 0 && <span className="chart-grow-x block h-full rounded-full bg-chart-1" style={{ width: `${(count / max) * 100}%` }} />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
