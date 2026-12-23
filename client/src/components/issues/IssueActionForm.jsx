import { useForm } from '../../utils/useForm.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Field from '../ui/Field.jsx';

const validate = ({ notes }) => (notes.trim().length < 5 ? { notes: 'Geben Sie mindestens 5 Zeichen ein' } : {});

/** Notes plus one button, used for resolving and for reopening. */
export default function IssueActionForm({ label, hint, submitLabel, variant, onSubmit }) {
  const form = useForm({ notes: '' }, validate, ({ notes }) => onSubmit(notes));
  return (
    <form onSubmit={form.onSubmit} noValidate className="mt-4 space-y-4">
      {form.formError && <Alert>{form.formError}</Alert>}
      <Field label={label} hint={hint} multiline rows={3} maxLength={2000} {...form.field('notes')} />
      <Button type="submit" variant={variant} disabled={form.busy}>{form.busy ? 'Wird gespeichert' : submitLabel}</Button>
    </form>
  );
}
