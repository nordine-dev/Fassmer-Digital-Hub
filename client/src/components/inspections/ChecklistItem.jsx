import { MessageSquarePlus } from 'lucide-react';
import { memo, useState } from 'react';
import { CHECK_RESULTS, ISSUE_SEVERITIES } from '../../utils/inspectionOptions.js';
import { checkLabel, label } from '../../utils/labels.js';
import Field from '../ui/Field.jsx';

const SELECTED = {
  OK: 'has-checked:bg-emerald-700 has-checked:text-white',
  Problem: 'has-checked:bg-red-700 has-checked:text-white',
  'Not checked': 'has-checked:bg-navy-600 has-checked:text-white',
};

/** One check: result, problem details when needed, and optional notes. */
function ChecklistItem({ item, index, errors, disabled, onChange }) {
  const [notesOpen, setNotesOpen] = useState(Boolean(item.notes));
  const notesError = errors[`checklist.${index}.notes`];
  // Stay open once shown: typing clears the error, and must not close the field again.
  if (notesError && !notesOpen) setNotesOpen(true);
  const change = (field) => (event) => onChange(index, field, event.target.value);
  return (
    <fieldset disabled={disabled} className="border-t border-navy-100 px-5 py-4 first:border-t-0">
      <legend className="sr-only">{checkLabel(item.label)}</legend>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span aria-hidden="true" className="font-medium">{checkLabel(item.label)}</span>
        <div className="grid shrink-0 grid-cols-3 overflow-hidden rounded-lg border border-navy-200 text-center text-sm font-medium sm:w-80">
          {CHECK_RESULTS.map((result) => (
            <label key={result} className={`flex min-h-11 cursor-pointer items-center justify-center border-l border-navy-200 px-2 first:border-l-0 hover:bg-navy-50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-sky-500 ${SELECTED[result]}`}>
              <input type="radio" name={`result-${item._id}`} value={result} checked={item.result === result} onChange={change('result')} className="sr-only" />
              {label(result)}
            </label>
          ))}
        </div>
      </div>

      {item.result === 'Problem' && (
        <div className="mt-4 grid gap-4 rounded-lg bg-red-50 p-4 sm:grid-cols-[1fr_10rem]">
          <Field label="Mangelbeschreibung" multiline rows={2} maxLength={2000} value={item.problemDescription} error={errors[`checklist.${index}.problemDescription`]} onChange={change('problemDescription')} />
          <Field label="Schweregrad" options={ISSUE_SEVERITIES} value={item.severity ?? 'Medium'} onChange={change('severity')} />
        </div>
      )}

      {notesOpen ? (
        <div className="mt-4">
          <Field label="Bemerkung" multiline rows={2} maxLength={2000} value={item.notes} error={notesError} onChange={change('notes')} />
        </div>
      ) : (
        <button type="button" onClick={() => setNotesOpen(true)} aria-label={`Bemerkung hinzufügen: ${checkLabel(item.label)}`} className="mt-2 inline-flex items-center gap-1.5 py-1 text-sm pointer-coarse:min-h-11 font-medium text-navy-600 hover:text-navy-900">
          <MessageSquarePlus size={15} aria-hidden="true" />
          Bemerkung hinzufügen
        </button>
      )}
    </fieldset>
  );
}

export default memo(ChecklistItem);
