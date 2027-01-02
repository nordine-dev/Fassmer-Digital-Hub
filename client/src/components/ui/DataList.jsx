import { Link } from 'react-router-dom';

const PHOTO = 'h-12 w-18 max-w-none shrink-0 rounded-md';
// A list narrower than this leaves out the "minor" columns. The record's own page shows them.
const cell = (column) => (column.minor ? 'hidden @min-[58rem]:table-cell' : '');

/**
 * Records as a table, and on phones as a simple list, one record below the other.
 * The switch depends on the list's own width, so it also fits beside the sidebar.
 * The first column links to the record; a column marked "badge" stands beside the title on phones.
 * With renderPhoto(row, className), each record also shows a picture.
 * With renderActions(row), each record also has buttons of its own.
 * @param {{ heading: string, render: (row: any) => any, badge?: boolean, nowrap?: boolean, minor?: boolean }[]} columns
 */
export default function DataList({ rows, columns, linkTo, renderPhoto, renderActions }) {
  const [title, ...others] = columns;
  const badge = others.find((column) => column.badge);
  const details = others.filter((column) => !column.badge);
  return (
    <div className="@container">
      <div className="hidden overflow-x-auto @2xl:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy-100 bg-navy-50/60 text-xs text-navy-600">
            <tr>
              {renderPhoto && <th scope="col" className="w-23 py-3 pl-4 font-semibold whitespace-nowrap">Foto</th>}
              {columns.map((column) => (
                <th key={column.heading} scope="col" className={`px-3 py-3 font-semibold whitespace-nowrap first:pl-5 last:pr-5 ${cell(column)}`}>{column.heading}</th>
              ))}
              {renderActions && <th scope="col" className="py-3 pr-4"><span className="sr-only">Aktionen</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-100">
            {rows.map((row) => (
              <tr key={row._id} className="transition-colors hover:bg-navy-50/70">
                {renderPhoto && <td className="w-23 py-3 pl-4">{renderPhoto(row, PHOTO)}</td>}
                <td className="min-w-36 px-3 py-3 wrap-anywhere first:pl-5">
                  <Link to={linkTo(row)} className="font-semibold text-navy-800 hover:underline">{title.render(row)}</Link>
                </td>
                {others.map((column) => (
                  <td key={column.heading} className={`px-3 py-3 tabular-nums last:pr-5 ${column.nowrap ? 'whitespace-nowrap' : 'min-w-26'} ${cell(column)}`}>{column.render(row)}</td>
                ))}
                {renderActions && <td className="w-12 py-3 pr-4 text-right">{renderActions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-navy-100 @2xl:hidden">
        {rows.map((row) => (
          <li key={row._id} className="relative p-4 hover:bg-navy-50">
            <div className="flex items-start gap-3">
              {renderPhoto?.(row, PHOTO)}
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                {/* The stretched link makes the whole entry a tap target. */}
                <Link to={linkTo(row)} className="min-w-0 font-semibold wrap-anywhere text-navy-800 after:absolute after:inset-0">{title.render(row)}</Link>
                {badge?.render(row)}
              </div>
            </div>
            <dl className="mt-3 space-y-1.5 text-sm">
              {details.map((column) => (
                <div key={column.heading} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-navy-600">{column.heading}</dt>
                  <dd className="min-w-0 text-right wrap-anywhere">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
            {/* Above the stretched link, so the buttons can be tapped. */}
            {renderActions && <div className="relative z-1 mt-2 flex justify-end">{renderActions(row)}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
