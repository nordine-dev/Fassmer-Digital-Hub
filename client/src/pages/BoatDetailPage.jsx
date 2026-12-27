import { ClipboardCheck, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deleteBoat } from '../api/boats.js';
import BoatAssignment from '../components/boats/BoatAssignment.jsx';
import BoatPhoto from '../components/boats/BoatPhoto.jsx';
import BoatInspections from '../components/inspections/BoatInspections.jsx';
import BoatIssues from '../components/issues/BoatIssues.jsx';
import Alert from '../components/ui/Alert.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Loading from '../components/ui/Loading.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { readApiError } from '../utils/apiError.js';
import { STATUS_TONES } from '../utils/boatOptions.js';
import { boatPhoto } from '../utils/brand.js';
import { formatDate } from '../utils/format.js';
import { label } from '../utils/labels.js';
import { useBoat } from '../utils/useBoat.js';

export default function BoatDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { boat, error } = useBoat(id);
  const [dialog, setDialog] = useState({ open: false, busy: false, error: '' });

  const confirmDelete = async () => {
    setDialog({ open: true, busy: true, error: '' });
    try {
      await deleteBoat(id);
      navigate('/boats', { replace: true });
    } catch (failure) {
      setDialog({ open: true, busy: false, error: readApiError(failure).message });
    }
  };

  const photo = boat && boatPhoto(boat.type);
  const details = boat && [
    ['Kennnummer', boat.identificationNumber],
    ['Typ', label(boat.type)],
    ['Hersteller', boat.manufacturer],
    ['Baujahr', boat.yearOfManufacture],
    ['Angelegt von', boat.createdBy?.name ?? 'Unbekannt'],
    ['Angelegt am', formatDate(boat.createdAt)],
    ['Zuletzt geändert am', formatDate(boat.updatedAt)],
  ];

  return (
    <>
      <BackLink to="/boats">Alle Boote</BackLink>
      {error && <Alert>{error}</Alert>}
      {!boat && !error && <Loading label="Boot wird geladen" />}
      {boat && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold wrap-anywhere">{boat.name}</h1>
              <StatusBadge tone={STATUS_TONES[boat.status]}>{label(boat.status)}</StatusBadge>
            </div>
            <div className="flex flex-wrap gap-3">
              {boat.status !== 'Retired' && (
                <Button to={`/inspections/new?boat=${id}`}><ClipboardCheck size={16} aria-hidden="true" />Neue Prüfung</Button>
              )}
              <Button variant="secondary" to={`/boats/${id}/edit`}><Pencil size={16} aria-hidden="true" />Bearbeiten</Button>
              {isAdmin && (
                <Button variant="danger" onClick={() => setDialog({ open: true, busy: false, error: '' })}>
                  <Trash2 size={16} aria-hidden="true" />Löschen
                </Button>
              )}
            </div>
          </div>
          <Card className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center">
            <figure>
              <BoatPhoto boat={boat} className="aspect-3/2 w-full rounded-lg" />
              <figcaption className="mt-2 text-xs text-navy-600">{boat.photoUpdatedAt ? 'Foto dieses Bootes' : `Beispielfoto für den Bootstyp${photo ? `. Foto: ${photo.credit}` : ''}`}</figcaption>
            </figure>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:gap-x-8 sm:gap-y-6">
              {details.map(([term, value]) => (
                <div key={term}>
                  <dt className="text-xs font-medium text-navy-600">{term}</dt>
                  <dd className="mt-1 font-medium wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {isAdmin && <BoatAssignment boat={boat} />}
          <BoatInspections boatId={id} />
          <BoatIssues boatId={id} />
          <ConfirmDialog {...dialog} title={`${boat.name} löschen?`} confirmLabel="Boot löschen" onConfirm={confirmDelete} onCancel={() => setDialog({ open: false, busy: false, error: '' })}>
            <p>Das Boot wird endgültig aus dem Bestand entfernt.</p>
          </ConfirmDialog>
        </>
      )}
    </>
  );
}
