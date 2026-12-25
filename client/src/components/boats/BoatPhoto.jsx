import { Ship } from 'lucide-react';
import { boatPhoto } from '../../utils/brand.js';
import { label } from '../../utils/labels.js';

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
