import Button from '../components/ui/Button.jsx';

export default function ForbiddenPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Keine Berechtigung</h1>
      <p className="mt-2 mb-6 text-navy-600">Dieser Bereich ist für Ihre Rolle nicht freigegeben.</p>
      <Button to="/dashboard">Zur Übersicht</Button>
    </div>
  );
}
