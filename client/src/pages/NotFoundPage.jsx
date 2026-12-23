import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Seite nicht gefunden</h1>
      <p className="mt-2 text-navy-600">Unter dieser Adresse gibt es keine Seite.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-navy-700 underline">
        Zur Startseite
      </Link>
    </div>
  );
}
