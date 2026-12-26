import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { summarizeProblems } from '../../api/issues.js';
import { readApiError } from '../../utils/apiError.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import AiPanel, { AiList } from './AiPanel.jsx';

/** Summarises open problems on request, for all boats or for one. */
export default function ProblemSummary({ boatId }) {
  const [state, setState] = useState({ busy: false, error: '', data: null });

  const load = async () => {
    setState({ busy: true, error: '', data: null });
    try {
      setState({ busy: false, error: '', data: await summarizeProblems(boatId) });
    } catch (error) {
      setState({ busy: false, error: readApiError(error).message, data: null });
    }
  };

  const { busy, error, data } = state;
  return (
    <div className="mt-6 space-y-4">
      <Button variant="secondary" onClick={load} disabled={busy}><Sparkles size={16} aria-hidden="true" />{busy ? 'Wird zusammengefasst' : 'Offene Mängel mit KI zusammenfassen'}</Button>
      <div aria-live="polite">
        {error && <Alert>{error}</Alert>}
        {data?.total === 0 && <p className="text-sm text-navy-600">Es gibt keine offenen Mängel.</p>}
        {data?.result && (
          <AiPanel source={data.result.source} fallback={data.result.fallback} disclaimer={data.result.disclaimer}>
            <p>{data.result.summary}</p>
            {data.included < data.total && <p>Berücksichtigt sind die {data.included} neuesten von {data.total} offenen Mängeln.</p>}
            <AiList title="Empfohlene nächste Schritte" items={data.result.recommendations} />
          </AiPanel>
        )}
      </div>
    </div>
  );
}
