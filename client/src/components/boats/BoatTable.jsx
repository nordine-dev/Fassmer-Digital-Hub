import { STATUS_TONES } from '../../utils/boatOptions.js';
import { label } from '../../utils/labels.js';
import DataList from '../ui/DataList.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import BoatPhoto, { PhotoNote } from './BoatPhoto.jsx';

const COLUMNS = [
  { heading: 'Boot', render: (boat) => boat.name },
  { heading: 'Kennnummer', render: (boat) => boat.identificationNumber, nowrap: true },
  { heading: 'Typ', render: (boat) => label(boat.type), nowrap: true },
  { heading: 'Hersteller', render: (boat) => boat.manufacturer },
  { heading: 'Baujahr', render: (boat) => boat.yearOfManufacture },
  { heading: 'Status', render: (boat) => <StatusBadge tone={STATUS_TONES[boat.status]}>{label(boat.status)}</StatusBadge>, badge: true },
];

export default function BoatTable({ boats }) {
  return (
    <>
      <DataList rows={boats} columns={COLUMNS} linkTo={(boat) => `/boats/${boat._id}`} renderPhoto={(boat, className) => <BoatPhoto boat={boat} className={className} />} />
      {boats.some((boat) => boat.photoUpdatedAt) ? <PhotoNote>Boote ohne eigenes Foto zeigen ein Beispielfoto für den Bootstyp.</PhotoNote> : <PhotoNote />}
    </>
  );
}
