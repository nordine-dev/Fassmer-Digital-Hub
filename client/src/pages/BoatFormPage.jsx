import { useNavigate, useParams } from 'react-router-dom';
import { createBoat, updateBoat } from '../api/boats.js';
import BoatForm from '../components/boats/BoatForm.jsx';
import Alert from '../components/ui/Alert.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Loading from '../components/ui/Loading.jsx';
import { useBoat } from '../utils/useBoat.js';

/** Adds a boat, or edits one when the address contains an id. */
export default function BoatFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { boat, error } = useBoat(id);
  const backTo = id ? `/boats/${id}` : '/boats';

  const save = async (values) => {
    const saved = id ? await updateBoat(id, values) : await createBoat(values);
    navigate(`/boats/${saved._id}`, { replace: true });
  };

  return (
    <>
      <BackLink to={backTo}>{id ? 'Bootsdetails' : 'Alle Boote'}</BackLink>
      <h1 className="text-2xl font-semibold">{id ? 'Boot bearbeiten' : 'Boot anlegen'}</h1>
      {error && <div className="mt-6"><Alert>{error}</Alert></div>}
      {id && !boat && !error && <Loading label="Boot wird geladen" />}
      {(!id || boat) && <BoatForm boat={boat ?? undefined} submitLabel={id ? 'Änderungen speichern' : 'Boot anlegen'} cancelTo={backTo} onSave={save} />}
    </>
  );
}
