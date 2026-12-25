import { useRef } from 'react';
import { addIssueNote, resolveIssue, startRepair } from '../../api/issues.js';
import { useForm } from '../../utils/useForm.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';

const validate = ({ notes }) => (notes.trim().length < 5 ? { notes: 'Geben Sie mindestens 5 Zeichen ein' } : {});

/** One note, saved either on its own or together with a new repair status. */
export default function IssueRepairForm({ issue, onUpdate }) {
  const action = useRef(addIssueNote);
  const form = useForm({ notes: '' }, validate, async ({ notes }, { reset }) => {
    const updated = await action.current(issue._id, notes);
    reset();
    onUpdate(updated);
  });
  const button = (work) => ({ type: 'submit', disabled: form.busy, onClick: () => { action.current = work; } });
  return (
    <Card>
      <h2 className="font-semibold">Mangel bearbeiten</h2>
      <form onSubmit={form.onSubmit} noValidate className="mt-4 space-y-4">
        {form.formError && <Alert>{form.formError}</Alert>}
        <Field label="Wartungsvermerk" hint="Beschreiben Sie, was geplant ist oder durchgeführt wurde" multiline rows={3} maxLength={2000} {...form.field('notes')} />
        <div className="flex flex-wrap gap-3">
          <Button {...button(resolveIssue)}>Als behoben markieren</Button>
          {issue.status === 'Open' && <Button variant="secondary" {...button(startRepair)}>Bearbeitung beginnen</Button>}
          <Button variant="secondary" {...button(addIssueNote)}>Nur Notiz speichern</Button>
        </div>
      </form>
    </Card>
  );
}
