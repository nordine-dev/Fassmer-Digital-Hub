import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../ui/StatusBadge.jsx';

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 2;

/**
 * Shares of a whole. rows: { key, label, count, color, tone, to? }.
 * The list beside the ring names every part with its value, so colour is never the only cue.
 */
export default function DonutChart({ rows, unit }) {
  const [active, setActive] = useState(null);
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const shown = rows.find((row) => row.key === active);
  const parts = rows.filter((row) => row.count > 0);
  let offset = 0;
  const arcs = parts.map((row) => {
    const size = (row.count / total) * LENGTH;
    const arc = { ...row, size: parts.length > 1 ? size - GAP : size, offset };
    offset += size;
    return arc;
  });
  const highlight = (key) => ({ onMouseEnter: () => setActive(key), onMouseLeave: () => setActive(null) });

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-5">
      <div aria-hidden="true" className="relative size-44 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11" className="stroke-navy-100" />
          {total > 0 && <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="11.5" className="stroke-white" />}
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth="11"
              strokeDasharray={`${arc.size} ${LENGTH - arc.size}`}
              strokeDashoffset={-arc.offset}
              className="transition-opacity"
              opacity={shown && shown.key !== arc.key ? 0.3 : 1}
              {...highlight(arc.key)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="text-4xl font-semibold">{shown ? shown.count : total}</span>
          <span className="mt-0.5 text-xs text-navy-600">{shown ? `${total ? Math.round((shown.count / total) * 100) : 0} % von ${total}` : unit}</span>
        </div>
      </div>
      <ul className="min-w-44 flex-1 divide-y divide-navy-100">
        {rows.map((row) => {
          const content = (
            <>
              <span className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                <StatusBadge tone={row.tone}>{row.label}</StatusBadge>
              </span>
              <span className="font-semibold tabular-nums">{row.count}</span>
            </>
          );
          const style = 'flex items-center justify-between gap-3 py-2.5';
          return (
            <li key={row.key} {...highlight(row.key)}>
              {row.to ? <Link to={row.to} onFocus={() => setActive(row.key)} onBlur={() => setActive(null)} className={`${style} hover:bg-navy-50`}>{content}</Link> : <div className={style}>{content}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
