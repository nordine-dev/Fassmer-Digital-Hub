import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { completeInspection, discardInspection, saveInspection } from '../../api/inspections.js';
import { readApiError } from '../../utils/apiError.js';
import { findMissing, groupByCategory, toProgress } from '../../utils/checklist.js';
import { plural } from '../../utils/format.js';
import { useAutosave } from '../../utils/useAutosave.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import CategoryLabel from '../ui/CategoryLabel.jsx';
import Card from '../ui/Card.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import Field from '../ui/Field.jsx';
import ChecklistItem from './ChecklistItem.jsx';

const SAVE_LABELS = { saved: 'Alle Änderungen gespeichert', pending: 'Änderungen werden gleich gespeichert', saving: 'Wird gespeichert', error: 'Nicht gespeichert' };
const CLOSED = { action: null, busy: false, error: '' };

/** Checklist of an open inspection. Changes are saved automatically. */
export default function InspectionEditor({ inspection, onCompleted }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => ({ checklist: inspection.checklist, generalNotes: inspection.generalNotes }));
  const [errors, setErrors] = useState({});
  const [dialog, setDialog] = useState(CLOSED);
  const autosave = useAutosave(draft, (value) => saveInspection(inspection._id, toProgress(value)));

  const changeItem = useCallback((index, field, value) => {
    setDraft((current) => ({
      ...current,
      checklist: current.checklist.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
    // A new result changes which explanations are needed, so clear all messages of the item.
    setErrors((current) => {
      const remaining = Object.entries(current).filter(([key]) => !key.startsWith(`checklist.${index}.`));
      return remaining.length === Object.keys(current).length ? current : Object.fromEntries(remaining);
    });
  }, []);

  const groups = useMemo(() => groupByCategory(draft.checklist), [draft.checklist]);
  const checked = draft.checklist.filter((item) => item.result !== 'Not checked').length;
  const problems = draft.checklist.filter((item) => item.result === 'Problem').length;
  const errorCount = Object.keys(errors).length;

  const showErrors = (found) => {
    setErrors(found);
    // Wait for the messages to appear, then move to the first one.
    requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
  };

  const requestCompletion = () => {
    const missing = findMissing(draft.checklist);
    if (Object.keys(missing).length > 0) showErrors(missing);
    else setDialog({ action: 'complete', busy: false, error: '' });
  };

  const confirm = async () => {
    const { action } = dialog;
    setDialog({ action, busy: true, error: '' });
    try {
      if (action === 'discard') {
        await autosave.flush();
        await discardInspection(inspection._id);
        navigate(`/boats/${inspection.boat}`, { replace: true });
      } else if (await autosave.flush()) {
        onCompleted(await completeInspection(inspection._id));
      } else {
        setDialog({ action, busy: false, error: 'Die letzten Änderungen konnten nicht gespeichert werden. Die Prüfung wurde deshalb nicht abgeschlossen.' });
      }
    } catch (error) {
      const { message, fields } = readApiError(error);
      if (Object.keys(fields).length > 0) {
        setDialog(CLOSED);
        showErrors(fields);
      } else setDialog({ action, busy: false, error: message });
    }
  };

  return (
    <>
      {groups.map(({ category, items }) => (
        <Card key={category} className="mt-6 overflow-hidden !p-0">
          <h2 className="border-b border-navy-100 bg-navy-50 px-5 py-3 font-semibold"><CategoryLabel category={category} /></h2>
          {items.map(({ index }) => (
            <ChecklistItem key={draft.checklist[index]._id} item={draft.checklist[index]} index={index} errors={errors} disabled={dialog.busy} onChange={changeItem} />
          ))}
        </Card>
      ))}
      <Card className="mt-6">
        <Field label="Allgemeine Bemerkungen" multiline rows={3} maxLength={5000} disabled={dialog.busy} value={draft.generalNotes} onChange={(event) => { const { value } = event.target; setDraft((current) => ({ ...current, generalNotes: value })); }} />
      </Card>

      <div data-bottom-bar className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-navy-200 bg-white px-4 py-3 shadow-lg sm:mx-0 sm:rounded-t-xl sm:border-x sm:px-5">
        {errorCount > 0 && <p role="alert" className="mb-2 text-sm font-medium text-red-700">{plural(errorCount, 'Angabe fehlt', 'Angaben fehlen')} noch, bevor Sie die Prüfung abschließen können.</p>}
        {autosave.status === 'error' && <div className="mb-3"><Alert action={<Button variant="secondary" onClick={autosave.flush}>Erneut versuchen</Button>}>Nicht gespeichert: {autosave.error}</Alert></div>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <p className="font-semibold tabular-nums">{checked} von {draft.checklist.length} geprüft, {plural(problems, 'Mangel', 'Mängel')}</p>
            <p aria-live="polite" className="text-xs text-navy-600">{SAVE_LABELS[autosave.status]}</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setDialog({ action: 'discard', busy: false, error: '' })}>Verwerfen</Button>
            <Button onClick={requestCompletion}>Abschließen</Button>
          </div>
        </div>
      </div>

      <ConfirmDialog open={dialog.action === 'complete'} busy={dialog.busy} error={dialog.error} title="Prüfung abschließen?" confirmLabel="Prüfung abschließen" confirmVariant="primary" onConfirm={confirm} onCancel={() => setDialog(CLOSED)}>
        <p>Danach kann die Prüfung nicht mehr geändert werden. {problems > 0 && `${plural(problems, 'Mangel wird', 'Mängel werden')} an die Wartung gemeldet.`}</p>
      </ConfirmDialog>
      <ConfirmDialog open={dialog.action === 'discard'} busy={dialog.busy} error={dialog.error} title="Prüfung verwerfen?" confirmLabel="Prüfung verwerfen" onConfirm={confirm} onCancel={() => setDialog(CLOSED)}>
        <p>Alle bisher erfassten Ergebnisse und Bemerkungen werden endgültig gelöscht.</p>
      </ConfirmDialog>
    </>
  );
}
