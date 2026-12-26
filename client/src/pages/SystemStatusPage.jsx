import { Bot, Database, RefreshCw, Server } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from '../api/health.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';

const DATABASE = {
  connected: { tone: 'success', label: 'Verbunden', text: 'MongoDB Atlas antwortet.' },
  disconnected: { tone: 'danger', label: 'Nicht verbunden', text: 'MongoDB Atlas ist nicht erreichbar. Die Ursache steht im Serverprotokoll.' },
  not_configured: { tone: 'warning', label: 'Nicht konfiguriert', text: 'Tragen Sie MONGODB_URI in server/.env ein und starten Sie den Server neu.' },
};
const UNKNOWN = { tone: 'neutral', label: 'Unbekannt', text: 'Verfügbar, sobald die API antwortet.' };

function describe(health, failed) {
  const api = health
    ? { tone: 'success', label: 'In Betrieb', text: 'Die Express-API antwortet.' }
    : failed
      ? { tone: 'danger', label: 'Nicht erreichbar', text: 'Starten Sie den Server mit „npm run dev“ im Ordner server.' }
      : { tone: 'neutral', label: 'Wird geprüft', text: 'Verbindung zur API wird aufgebaut.' };
  const ai =
    health?.ai.mode === 'demo'
      ? { tone: 'warning', label: 'Ohne KI-Anbieter', text: 'Die Antworten folgen festen Regeln und sind Beispiele.' }
      : health?.ai.mode === 'gemini'
        ? { tone: 'success', label: 'Gemini eingerichtet', text: 'Antworten kommen von Google Gemini. Bei einem Fehler antworten die festen Regeln.' }
        : UNKNOWN;
  return [
    { name: 'API-Server', icon: Server, ...api },
    { name: 'Datenbank', icon: Database, ...(DATABASE[health?.database] ?? UNKNOWN) },
    { name: 'KI-Assistent', icon: Bot, ...ai },
  ];
}

export default function SystemStatusPage() {
  const [state, setState] = useState({ health: null, failed: false, loading: true });

  const load = useCallback(async (signal) => {
    setState((current) => ({ ...current, loading: true }));
    try {
      const health = await fetchHealth(signal);
      setState({ health, failed: false, loading: false });
    } catch {
      if (!signal?.aborted) setState({ health: null, failed: true, loading: false });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Systemstatus</h1>
          <p className="mt-1 text-sm text-navy-600">Aktueller Zustand der Dienste dieser Anwendung.</p>
        </div>
        <Button variant="secondary" onClick={() => load()} disabled={state.loading}>
          <RefreshCw size={16} aria-hidden="true" className={state.loading ? 'animate-spin' : ''} />
          Erneut prüfen
        </Button>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3" aria-live="polite">
        {describe(state.health, state.failed).map(({ name, icon: Icon, tone, label, text }) => (
          <Card key={name}>
            <div className="flex items-center justify-between gap-3">
              <Icon size={22} className="text-navy-600" aria-hidden="true" />
              <StatusBadge tone={tone}>{label}</StatusBadge>
            </div>
            <h2 className="mt-5 font-semibold">{name}</h2>
            <p className="mt-1 text-sm leading-relaxed text-navy-600">{text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
