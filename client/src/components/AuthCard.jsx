import Alert from './ui/Alert.jsx';
import Button from './ui/Button.jsx';
import Card from './ui/Card.jsx';

/** Shared frame of the sign-in and registration forms. */
export default function AuthCard({ title, intro, submitLabel, form, footer, children }) {
  return (
    <Card className="mx-auto max-w-md sm:p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-navy-600">{intro}</p>
      <form onSubmit={form.onSubmit} noValidate className="mt-6 space-y-5">
        {form.formError && <Alert>{form.formError}</Alert>}
        {children}
        <Button type="submit" className="w-full" disabled={form.busy}>
          {form.busy ? 'Bitte warten' : submitLabel}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-navy-600">{footer}</p>
    </Card>
  );
}
