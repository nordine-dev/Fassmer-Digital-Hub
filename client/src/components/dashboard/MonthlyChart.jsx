import { formatMonth, plural } from '../../utils/format.js';

const SERIES = [
  ['Ohne Mängel', 'bg-chart-1'],
  ['Mit Mängeln', 'bg-chart-2'],
];

/** Completed inspections per month, split by whether they found problems. */
export default function MonthlyChart({ months }) {
  const max = Math.max(1, ...months.map((month) => month.completed));
  return (
    <>
      <ul aria-label="Legende" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-navy-700">
        {SERIES.map(([name, color]) => (
          <li key={name} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />{name}</li>
        ))}
      </ul>
      <ul className="mt-5 grid grid-cols-6 gap-2">
        {months.map(({ month, completed, withProblems }) => {
          const clean = completed - withProblems;
          return (
            <li
              key={month}
              tabIndex={0}
              aria-label={`${formatMonth(month, true)}: ${plural(completed, 'Prüfung', 'Prüfungen')} abgeschlossen, ${withProblems} mit Mängeln`}
              className="group relative"
            >
              <div aria-hidden="true" className="flex h-48 flex-col items-center justify-end border-b border-navy-200 group-hover:bg-navy-50 group-focus-visible:bg-navy-50">
                <span className="mb-1.5 text-sm font-semibold">{completed}</span>
                <div className="chart-grow-y flex w-8 flex-col gap-0.5 overflow-hidden rounded-t-md" style={{ height: `${(completed / max) * 82}%` }}>
                  {withProblems > 0 && <div className={SERIES[1][1]} style={{ flex: withProblems }} />}
                  {clean > 0 && <div className={SERIES[0][1]} style={{ flex: clean }} />}
                </div>
              </div>
              <p aria-hidden="true" className="mt-2 text-center text-xs text-navy-600">{formatMonth(month)}</p>
              <div aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max -translate-x-1/2 rounded-md bg-navy-900 px-3 py-2 text-xs text-white shadow-lg group-first:left-0 group-first:translate-x-0 group-last:left-auto group-last:right-0 group-last:translate-x-0 group-hover:block group-focus-visible:block">
                <p className="font-semibold">{formatMonth(month, true)}</p>
                <p className="mt-0.5">{completed} abgeschlossen</p>
                <p>{clean} ohne Mängel</p>
                <p>{withProblems} mit Mängeln</p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
