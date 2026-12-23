import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { suggestForIssue } from '../../api/issues.js';
import { readApiError } from '../../utils/apiError.js';
import AnalysisResult from '../ai/AnalysisResult.jsx';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';

/** The stored suggestion in the shape of a fresh answer. */
const toAnalysis = ({ category, aiSuggestion: { preliminaryChecks, ...rest } }, disclaimer) => ({ ...rest, status: 'answered', category, checks: preliminaryChecks, disclaimer });

/** AI suggestion of a problem. It never changes the problem's status or severity. */
export default function IssueSuggestion({ issue, disclaimer, canRequest, onUpdate }) {
  const [state, setState] = useState({ busy: false, error: '', questions: null });

  const request = async () => {
    setState({ busy: true, error: '', questions: null });
    try {
      const { analysis, ...updated } = await suggestForIssue(issue._id);
      onUpdate(updated);
      setState({ busy: false, error: '', questions: analysis.status === 'needs_clarification' ? analysis : null });
    } catch (error) {
      setState({ busy: false, error: readApiError(error).message, questions: null });
    }
  };

  const analysis = state.questions ?? (issue.aiSuggestion && toAnalysis(issue, disclaimer));
  return (
    <div className="space-y-4" aria-live="polite">
      {analysis && <AnalysisResult analysis={analysis} />}
      {!analysis && !canRequest && <p className="text-sm text-navy-600">Für diesen Mangel wurde keine KI-Empfehlung angefordert.</p>}
      {state.error && <Alert>{state.error}</Alert>}
      {canRequest && (
        <Button variant="secondary" onClick={request} disabled={state.busy}>
          <Sparkles size={16} aria-hidden="true" />
          {state.busy ? 'Wird angefragt' : analysis ? 'Erneut anfragen' : 'KI-Empfehlung anfordern'}
        </Button>
      )}
    </div>
  );
}
