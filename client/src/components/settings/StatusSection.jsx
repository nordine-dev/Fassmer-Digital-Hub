import { Bot, Database, RefreshCw, Server } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from '../../api/health.js';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';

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

/** Part of the settings. Guests see the same content on a page of its own, with standalone set. */
export default function StatusSection({ standalone = false }) {
  const Title = standalone ? 'h1' : 'h2';
  const Name = standalone ? 'h2' : 'h3';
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
          <Title className={`font-semibold ${standalone ? 'text-2xl' : 'text-lg'}`}>Systemstatus</Title>
          <p className="mt-1 text-sm text-navy-600">Aktueller Zustand der Dienste dieser Anwendung.</p>
        </div>
        <Button variant="secondary" onClick={() => load()} disabled={state.loading}>
          <RefreshCw size={16} aria-hidden="true" className={state.loading ? 'animate-spin' : ''} />
          Erneut prüfen
        </Button>
      </div>
      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(15rem,100%),1fr))] gap-5" aria-live="polite">
        {describe(state.health, state.failed).map(({ name, icon: Icon, tone, label, text }) => (
          <Card key={name}>
            <div className="flex items-center justify-between gap-3">
              <Icon size={22} className="text-navy-600" aria-hidden="true" />
              <StatusBadge tone={tone}>{label}</StatusBadge>
            </div>
            <Name className="mt-5 font-semibold">{name}</Name>
            <p className="mt-1 text-sm leading-relaxed text-navy-600">{text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
