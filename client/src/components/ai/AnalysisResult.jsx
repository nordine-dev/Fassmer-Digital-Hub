import { label } from '../../utils/labels.js';
import AiPanel, { AiList } from './AiPanel.jsx';

/** Shows an answer, or the questions the assistant needs answered first. */
export default function AnalysisResult({ analysis }) {
  const { status, category, summary, possibleCauses, checks, technicianRequired, technicianReason, questions, safetyAnswer } = analysis;
  return (
    <AiPanel source={analysis.source} fallback={analysis.fallback} disclaimer={analysis.disclaimer}>
      {safetyAnswer && <p className="font-semibold">{safetyAnswer}</p>}
      {status === 'needs_clarification' ? (
        <AiList title="Weitere Angaben erforderlich" items={questions} />
      ) : (
        <>
          <p><span className="font-semibold">Kategorie:</span> {label(category)}</p>
          <p><span className="font-semibold">Zusammenfassung:</span> {summary}</p>
          {possibleCauses?.length > 0 && <AiList title="Mögliche Ursachen" items={possibleCauses} />}
          <AiList title="Empfohlene erste Prüfschritte" items={checks} ordered />
          <div>
            <h3 className="font-semibold">{technicianRequired ? 'Prüfung durch Fachkraft erforderlich' : 'Wann eine Fachkraft hinzuzuziehen ist'}</h3>
            <p className="mt-1">{technicianReason}</p>
          </div>
        </>
      )}
    </AiPanel>
  );
}
