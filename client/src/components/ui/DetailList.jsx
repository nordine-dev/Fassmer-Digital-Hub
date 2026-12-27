/** Terms and values in a responsive grid. @param {{ items: [string, any][] }} props */
export default function DetailList({ items }) {
  return (
    <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {items.map(([term, value]) => (
        <div key={term} className="min-w-0">
          <dt className="text-xs font-medium text-navy-600">{term}</dt>
          <dd className="mt-1 font-medium wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
