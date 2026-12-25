import { CircleCheck } from 'lucide-react';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Card from './Card.jsx';

/** A titled form with error message, confirmation and one save button. Takes the result of useForm. */
export default function FormCard({ title, intro, form, submitLabel = 'Speichern', children }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold">{title}</h2>
      {intro && <p className="mt-1 text-sm text-navy-600">{intro}</p>}
      <form onSubmit={form.onSubmit} noValidate aria-label={title} className="mt-5 space-y-5">
        {form.formError && <Alert>{form.formError}</Alert>}
        {children}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={form.busy}>{form.busy ? 'Wird gespeichert' : submitLabel}</Button>
          <span role="status" className="text-sm font-medium text-emerald-800">
            {form.saved && <span className="inline-flex items-center gap-1.5"><CircleCheck size={16} aria-hidden="true" />Gespeichert</span>}
          </span>
        </div>
      </form>
    </Card>
  );
}
