import { LifeBuoy } from 'lucide-react';
import { logoAddress } from '../../api/settings.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { logoUrl } from '../../utils/brand.js';

/** Logo and application name, for dark backgrounds. Without any logo, an icon and the name are always shown. */
export default function Brand({ logoOnly = false }) {
  const { settings } = useSettings();
  // A logo from the settings replaces the built-in one.
  const custom = settings.logoVersion && logoAddress(settings.logoVersion);
  const hasLogo = Boolean(custom || logoUrl);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-white">
      {custom ? (
        <img src={custom} alt={settings.companyName || 'Firmenlogo'} className="max-h-10 max-w-37" />
      ) : logoUrl ? (
        <img src={logoUrl} alt="Fassmer" width="148" height="35" />
      ) : (
        <LifeBuoy size={26} className="text-accent" aria-hidden="true" />
      )}
      {!(logoOnly && hasLogo) && settings.applicationName}
    </span>
  );
}
