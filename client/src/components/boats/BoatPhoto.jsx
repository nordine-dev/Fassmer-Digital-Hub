import { Ship } from 'lucide-react';
import { boatPhoto } from '../../utils/brand.js';
import { label } from '../../utils/labels.js';

export function PhotoNote() {
  return <p className="border-t border-navy-100 px-5 py-3 text-xs text-navy-600">Die Fotos sind Beispiele für den Bootstyp und zeigen nicht das jeweilige Boot.</p>;
}

/** Example photo for the boat's type, not a photo of this very boat. Shows an icon when there is none. */
export default function BoatPhoto({ type, className = '' }) {
  const photo = boatPhoto(type);
  const caption = `Beispielfoto: ${label(type)}`;
  return photo ? (
    <img src={photo.url} alt={caption} title={`${caption}. Foto: ${photo.credit}`} loading="lazy" className={`bg-navy-100 object-cover ${className}`} />
  ) : (
    <span className={`flex items-center justify-center bg-navy-100 text-navy-600 ${className}`}>
      <Ship size={28} aria-hidden="true" />
    </span>
  );
}
