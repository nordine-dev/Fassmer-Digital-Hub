import { Link } from 'react-router-dom';

/**
 * Records as a table where there is room, and as cards where there is not.
 * The switch depends on the list's own width, so it also fits beside the sidebar.
 * The first column links to the record; a column marked "badge" sits in the card's corner.
 * With renderPhoto(row, className), each record also shows a picture.
 * With smallPhoto, the table shows it smaller, for lists with many columns.
 * @param {{ heading: string, render: (row: any) => any, badge?: boolean, nowrap?: boolean }[]} columns
 */
export default function DataList({ rows, columns, linkTo, renderPhoto, smallPhoto = false }) {
  const [title, ...others] = columns;
  const badge = others.find((column) => column.badge);
  const details = others.filter((column) => !column.badge);
  return (
    <div className="@container">
      <table className="hidden w-full text-left text-sm @4xl:table">
        <thead className="border-b border-navy-100 bg-navy-50/60 text-xs text-navy-600">
          <tr>
            {renderPhoto && <th scope="col" className="py-3 pl-5 font-semibold">Foto</th>}
            {columns.map(({ heading }) => (
              <th key={heading} scope="col" className="whitespace-nowrap px-5 py-3 font-semibold">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy-100">
          {rows.map((row) => (
            <tr key={row._id} className="transition-colors hover:bg-navy-50/70">
              {renderPhoto && <td className={`py-3 pl-5 ${smallPhoto ? 'w-23' : 'w-32'}`}>{renderPhoto(row, smallPhoto ? 'h-12 w-18 rounded-md' : 'h-18 w-27 rounded-lg')}</td>}
              <td className="px-5 py-4 break-words">
                <Link to={linkTo(row)} className="font-semibold text-navy-800 hover:underline">{title.render(row)}</Link>
              </td>
              {others.map((column) => (
                <td key={column.heading} className={`px-5 py-4 tabular-nums ${column.nowrap ? 'whitespace-nowrap' : ''}`}>{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="grid gap-px bg-navy-100 @xl:grid-cols-2 @4xl:hidden">
        {rows.map((row) => (
          <li key={row._id} className="relative bg-white p-5 last:odd:col-span-full hover:bg-navy-50">
            {renderPhoto?.(row, 'mb-4 aspect-3/2 w-full rounded-lg')}
            <div className="flex flex-wrap items-start justify-between gap-2">
              {/* The stretched link makes the whole card a tap target. */}
              <Link to={linkTo(row)} className="min-w-0 font-semibold break-words text-navy-800 after:absolute after:inset-0">{title.render(row)}</Link>
              {badge?.render(row)}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {details.map((column) => (
                <div key={column.heading} className="min-w-0">
                  <dt className="text-xs text-navy-600">{column.heading}</dt>
                  <dd className="mt-0.5 break-words">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
