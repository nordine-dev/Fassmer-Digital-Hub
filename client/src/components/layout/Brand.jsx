import { LifeBuoy } from 'lucide-react';
import { logoUrl } from '../../utils/brand.js';

/** Logo and application name, for dark backgrounds. Without the logo file, an icon and the name are always shown. */
export default function Brand({ logoOnly = false }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-white">
      {logoUrl ? (
        <img src={logoUrl} alt="Fassmer" width="148" height="35" />
      ) : (
        <LifeBuoy size={26} className="text-accent" aria-hidden="true" />
      )}
      {!(logoOnly && logoUrl) && 'Bootsprüfung'}
    </span>
  );
}
