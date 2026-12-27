import { Link } from 'react-router-dom';
import { useLoad } from '../../utils/useLoad.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Loading from './Loading.jsx';

/**
 * The latest records that belong to another record, with a link to all of them.
 * @param {{ load: (signal: AbortSignal) => Promise<{ total: number }>, loadKey: string, shown: number }} props
 */
export default function RecentSection({ title, load, loadKey, shown, allLink, empty, children }) {
  const { data, error, retry } = useLoad(load, loadKey);
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {data?.total > shown && <Link to={allLink} className="text-sm font-semibold text-navy-700 underline">Alle {data.total} anzeigen</Link>}
      </div>
      <div className="mt-4 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-card">
        {error && <div className="p-5"><Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert></div>}
        {!data && !error && <Loading />}
        {data?.total === 0 && <p className="px-6 py-10 text-center text-sm text-navy-600">{empty}</p>}
        {data?.total > 0 && children(data)}
      </div>
    </section>
  );
}
