import { ImagePlus } from 'lucide-react';
import { useRef, useState } from 'react';
import { preparePhoto } from '../../utils/files.js';
import Button from '../ui/Button.jsx';
import BoatPhoto from './BoatPhoto.jsx';

/** Chooses, replaces or removes the boat's photo. Nothing is sent before the form is saved. */
export default function BoatPhotoField({ boat, photo, onChange, preparing, onPreparing }) {
  const input = useRef(null);
  const [error, setError] = useState('');
  const stored = photo === undefined && Boolean(boat.photoUpdatedAt);
  const shown = Boolean(photo) || stored;

  const choose = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // the same file can be chosen again
    if (!file) return;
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
  const remove = () => {
    setError('');
    onChange(boat.photoUpdatedAt ? null : undefined);
  };

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Foto (optional)</legend>
      <div className="flex flex-wrap items-center gap-5">
        {photo && <img src={`data:image/jpeg;base64,${photo}`} alt="Vorschau des Fotos" className="h-36 w-54 bg-navy-100 object-cover" />}
        {stored && <BoatPhoto boat={boat} className="h-36 w-54" />}
        {!shown && <span className="flex h-36 w-54 items-center justify-center border border-dashed border-navy-300 text-navy-600"><ImagePlus size={28} aria-hidden="true" /></span>}
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => input.current.click()} disabled={preparing}>{preparing ? 'Foto wird vorbereitet' : shown ? 'Foto ersetzen' : 'Foto auswählen'}</Button>
          {shown && <Button variant="secondary" onClick={remove} disabled={preparing}>Foto entfernen</Button>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" onChange={choose} aria-label="Fotodatei" className="hidden" />
      {error ? <p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p> : <p className="mt-1.5 text-xs text-navy-600">Große Fotos werden automatisch verkleinert. Ohne Foto erscheint ein Beispielfoto für den Bootstyp.</p>}
    </fieldset>
  );
}
