import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Loading from './Loading.jsx';

/** Frame for a list from useListQuery: loading, error and empty states, plus paging. */
export default function PagedList({ list, count, loadingLabel, empty, children }) {
  const { data, error, retry, update } = list;
  return (
    <>
      <div className="mt-5 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-card">
        {error && <div className="p-5"><Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert></div>}
        {!data && !error && <Loading label={loadingLabel} />}
        {data && (data.total > 0 && data.page <= data.pages ? children : <div className="px-6 py-16 text-center">{empty}</div>)}
      </div>
      {data && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm text-navy-600">
          <span aria-live="polite">{count(data.total)}{data.pages > 1 && `, Seite ${data.page} von ${data.pages}`}</span>
          {data.pages > 1 && (
            <span className="flex gap-2">
              <Button variant="secondary" disabled={data.page <= 1} onClick={() => update('page', String(data.page - 1))}>Zurück</Button>
              <Button variant="secondary" disabled={data.page >= data.pages} onClick={() => update('page', String(data.page + 1))}>Weiter</Button>
            </span>
          )}
        </div>
      )}
    </>
  );
}
