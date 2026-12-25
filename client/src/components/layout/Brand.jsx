import { logoAddress } from '../../api/settings.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { logoUrl } from '../../utils/brand.js';

/** The logo, for dark backgrounds. Without any logo, the application name takes its place. */
export default function Brand() {
  const { settings } = useSettings();
  // A logo from the settings replaces the built-in one.
  const custom = settings.logoVersion && logoAddress(settings.logoVersion);
  return (
    <span className="inline-flex items-center text-lg font-semibold text-white">
      {custom ? (
        <img src={custom} alt={settings.companyName || 'Firmenlogo'} className="max-h-10 max-w-37" />
      ) : logoUrl ? (
        <img src={logoUrl} alt="Fassmer" width="148" height="35" />
      ) : (
        settings.applicationName
      )}
    </span>
  );
}
