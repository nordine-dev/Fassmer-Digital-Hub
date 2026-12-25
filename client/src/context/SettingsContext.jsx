import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchPublicSettings } from '../api/settings.js';

// Used until the server answers, and while it is not reachable.
const DEFAULTS = { companyName: '', applicationName: 'Bootsprüfung', supportContact: '', pageSize: 10, language: 'de', registrationOpen: true, logoVersion: null };

const SettingsContext = createContext({ settings: DEFAULTS, reload: async () => {} });
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const reload = useCallback(async () => {
    try {
      setSettings(await fetchPublicSettings());
    } catch {
      // The defaults keep every page usable. Each page reports connection problems itself.
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  useEffect(() => {
    document.title = settings.applicationName;
  }, [settings.applicationName]);
  const value = useMemo(() => ({ settings, reload }), [settings, reload]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
