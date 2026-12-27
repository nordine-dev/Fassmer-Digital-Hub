import { ImagePlus, LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { preparePhoto } from '../../utils/files.js';
import Button from '../ui/Button.jsx';
import BoatPhoto from './BoatPhoto.jsx';

const FRAME = 'aspect-3/2 w-full rounded-lg';

/** Chooses, drops, replaces or removes the boat's photo. Nothing is sent before the form is saved. */
export default function BoatPhotoField({ boat, photo, onChange, preparing, onPreparing }) {
  const input = useRef(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const stored = photo === undefined && Boolean(boat.photoUpdatedAt);
  const shown = Boolean(photo) || stored;

  const use = async (file) => {
    if (!file || preparing) return;
    setError('');
    onPreparing(true);
    try {
      onChange(await preparePhoto(file));
    } catch {
      setError('Das Foto konnte nicht gelesen werden. Verwenden Sie zum Beispiel eine JPEG- oder PNG-Datei.');
    } finally {
      onPreparing(false);
    }
  };
  const choose = (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // the same file can be chosen again
    use(file);
  };
  const drop = (event) => {
    event.preventDefault();
    setDragging(false);
    use(event.dataTransfer.files[0]);
  };
  const remove = () => {
    setError('');
    onChange(boat.photoUpdatedAt ? null : undefined);
  };
  const Icon = preparing ? LoaderCircle : ImagePlus;
  const chooseButton = (
    <Button variant="secondary" onClick={() => input.current.click()} disabled={preparing}>
      {preparing ? 'Foto wird vorbereitet' : shown ? 'Foto ersetzen' : 'Foto auswählen'}
    </Button>
  );

  return (
    <fieldset className="min-w-0" onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
      <legend className="font-semibold">Foto <span className="text-sm font-normal text-navy-600">(optional)</span></legend>
      <div className="mt-5">
        {shown ? (
          <>
            {photo ? <img src={`data:image/jpeg;base64,${photo}`} alt="Vorschau des Fotos" className={`${FRAME} bg-navy-100 object-cover`} /> : <BoatPhoto boat={boat} className={FRAME} />}
            <div className="mt-4 flex flex-wrap gap-3">
              {chooseButton}
              <Button variant="secondary" onClick={remove} disabled={preparing}>Foto entfernen</Button>
            </div>
          </>
        ) : (
          <div className={`${FRAME} flex flex-col items-center justify-center gap-3 border-2 border-dashed p-4 text-center transition-colors ${dragging ? 'border-chart-2 bg-sky-50' : 'border-navy-200 bg-navy-50/60'}`}>
            <Icon size={28} aria-hidden="true" className={`text-chart-1 ${preparing ? 'animate-spin' : ''}`} />
            {chooseButton}
            <p className="text-xs text-navy-600">oder ein Bild hierher ziehen</p>
          </div>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" onChange={choose} aria-label="Fotodatei" className="hidden" />
      {error ? <p role="alert" className="mt-3 text-xs text-red-700">{error}</p> : <p className="mt-3 text-xs leading-relaxed text-navy-600">Große Fotos werden automatisch verkleinert. Ohne Foto erscheint ein Beispielfoto für den Bootstyp.</p>}
    </fieldset>
  );
}
