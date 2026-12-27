import { Ship } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getBoatPhoto } from '../../api/boats.js';
import { boatPhoto } from '../../utils/brand.js';
import { label } from '../../utils/labels.js';

export function PhotoNote({ children = 'Die Fotos sind Beispiele für den Bootstyp und zeigen nicht das jeweilige Boot.' }) {
  return <p className="border-t border-navy-100 px-5 py-3 text-xs text-navy-600">{children}</p>;
}

const Placeholder = ({ className }) => (
  <span className={`flex items-center justify-center bg-navy-100 text-navy-600 ${className}`}>
    <Ship size={28} aria-hidden="true" />
  </span>
);

/** The uploaded photo. It needs the sign-in token, so it cannot be a plain image address. */
function OwnPhoto({ boat, className }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let active = true;
    let created;
    setUrl(null);
    getBoatPhoto(boat)
      .then((blob) => {
        if (!active) return;
        created = URL.createObjectURL(blob);
        setUrl(created);
      })
      .catch(() => {}); // the placeholder stays
    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [boat._id, boat.photoUpdatedAt]);
  return url ? <img src={url} alt={`Foto: ${boat.name}`} className={`bg-navy-100 object-cover ${className}`} /> : <Placeholder className={className} />;
}

/** The boat's own photo when "boat" is given and has one, otherwise the example photo for its type. */
export default function BoatPhoto({ boat, type = boat?.type, className = '' }) {
  return boat?.photoUpdatedAt ? <OwnPhoto boat={boat} className={className} /> : <ExamplePhoto type={type} className={className} />;
}

/** Example photo for the boat's type, not a photo of this very boat. Shows an icon when there is none. */
function ExamplePhoto({ type, className }) {
  const photo = boatPhoto(type);
  const caption = `Beispielfoto: ${label(type)}`;
  return photo ? (
    <img src={photo.url} alt={caption} title={`${caption}. Foto: ${photo.credit}`} loading="lazy" className={`bg-navy-100 object-cover ${className}`} />
  ) : (
    <Placeholder className={className} />
  );
}
