import { useNavigate, useParams } from 'react-router-dom';
import { getInspection } from '../api/inspections.js';
import BoatPhoto from '../components/boats/BoatPhoto.jsx';
import DeleteInspection from '../components/inspections/DeleteInspection.jsx';
import InspectionBadge from '../components/inspections/InspectionBadge.jsx';
import InspectionEditor from '../components/inspections/InspectionEditor.jsx';
import InspectionResults from '../components/inspections/InspectionResults.jsx';
import InspectionSummary from '../components/inspections/InspectionSummary.jsx';
import ReportButton from '../components/inspections/ReportButton.jsx';
import Alert from '../components/ui/Alert.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import Loading from '../components/ui/Loading.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLoad } from '../utils/useLoad.js';

export default function InspectionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { data: inspection, error, retry, setData } = useLoad((signal) => getInspection(id, signal), id);
  const open = inspection?.status === 'In progress';
  const canEdit = open && (isAdmin || inspection.inspector === user._id);

  const showCompleted = (completed) => {
    setData(completed);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <BackLink to="/inspections">Alle Prüfungen</BackLink>
      {error && <Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert>}
      {!inspection && !error && <Loading label="Prüfung wird geladen" />}
      {inspection && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <BoatPhoto type={inspection.boatSnapshot.type} className="h-18 w-27 shrink-0 rounded-lg" />
            <h1 className="text-2xl font-semibold wrap-anywhere">Prüfung: {inspection.boatSnapshot.name}</h1>
            <InspectionBadge inspection={inspection} />
            {!open && <div className="flex flex-wrap items-start gap-3 sm:ml-auto"><ReportButton inspection={inspection} />{isAdmin && <DeleteInspection inspection={inspection} onDeleted={() => navigate('/inspections', { replace: true })} />}</div>}
          </div>
          <p className="mt-2 max-w-3xl text-sm text-navy-600">
            Dieses Protokoll gibt die erfassten Ergebnisse wieder. Es bestätigt nicht, dass das Boot sicher betrieben werden kann. Diese Entscheidung trifft ausschließlich qualifiziertes Fachpersonal.
          </p>
          <InspectionSummary inspection={inspection} />
          {open && !canEdit && <p className="mt-6 text-sm text-navy-600">Nur {inspection.inspectorName} oder die Administration kann diese Prüfung ändern.</p>}
          {canEdit ? <InspectionEditor key={id} inspection={inspection} onCompleted={showCompleted} /> : <InspectionResults inspection={inspection} />}
        </>
      )}
    </>
  );
}
