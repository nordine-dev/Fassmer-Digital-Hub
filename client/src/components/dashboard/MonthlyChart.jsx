import { formatMonth, plural } from '../../utils/format.js';

/** Completed inspections per month. One series, so one colour and no legend. */
export default function MonthlyChart({ months }) {
  const max = Math.max(1, ...months.map((month) => month.completed));
  return (
    <ul className="mt-6 grid grid-cols-6 gap-2">
      {months.map(({ month, completed, withProblems }) => (
        <li
          key={month}
          tabIndex={0}
          aria-label={`${formatMonth(month, true)}: ${plural(completed, 'Prüfung', 'Prüfungen')} abgeschlossen, ${withProblems} mit Mängeln`}
          className="group relative rounded-md"
        >
          <div aria-hidden="true" className="flex h-44 flex-col items-center justify-end border-b border-navy-200 group-hover:bg-navy-50 group-focus-visible:bg-navy-50">
            <span className="mb-1.5 text-sm font-semibold tabular-nums">{completed}</span>
            <div className="w-6 rounded-t bg-navy-600" style={{ height: `${(completed / max) * 80}%` }} />
          </div>
          <p aria-hidden="true" className="mt-2 text-center text-xs text-navy-600">{formatMonth(month)}</p>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max -translate-x-1/2 rounded-lg bg-navy-900 px-3 py-2 text-xs text-white shadow-lg group-first:left-0 group-first:translate-x-0 group-last:left-auto group-last:right-0 group-last:translate-x-0 group-hover:block group-focus-visible:block">
            <p className="font-semibold">{formatMonth(month, true)}</p>
            <p className="mt-0.5">{completed} abgeschlossen</p>
            <p>{withProblems} mit Mängeln</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
