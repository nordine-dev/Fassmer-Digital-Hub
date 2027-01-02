import { formatDay } from '../../utils/format.js';
import BoatPhoto, { PhotoNote } from '../boats/BoatPhoto.jsx';
import DataList from '../ui/DataList.jsx';
import InspectionBadge from './InspectionBadge.jsx';

const total = ({ ok, problem, notChecked }) => ok + problem + notChecked;

const DATE = { heading: 'Prüfdatum', render: (row) => formatDay(row.inspectionDate), nowrap: true };
const BOAT = { heading: 'Boot', render: (row) => row.boatSnapshot.name };
const REST = [
  { heading: 'Prüfer/-in', render: (row) => row.inspectorName },
  { heading: 'Geprüft', render: ({ counts }) => `${total(counts) - counts.notChecked} von ${total(counts)}`, nowrap: true, minor: true },
  { heading: 'Mängel', render: ({ counts }) => counts.problem, nowrap: true },
  { heading: 'Status', render: (row) => <InspectionBadge inspection={row} />, badge: true },
];
const ID_NUMBER = { heading: 'Kennnummer', render: (row) => row.boatSnapshot.identificationNumber, minor: true };

/** On a boat's own page the boat columns are left out. */
export default function InspectionTable({ inspections, showBoat = true, renderActions }) {
  const columns = showBoat ? [BOAT, ID_NUMBER, DATE, ...REST] : [DATE, ...REST];
  const renderPhoto = showBoat ? (row, className) => <BoatPhoto type={row.boatSnapshot.type} className={className} /> : undefined;
  return (
    <>
      <DataList rows={inspections} columns={columns} linkTo={(row) => `/inspections/${row._id}`} renderPhoto={renderPhoto} renderActions={renderActions} />
      {showBoat && <PhotoNote />}
    </>
  );
}
