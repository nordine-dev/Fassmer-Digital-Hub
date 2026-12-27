import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../api/auth.js';
import AuthCard from '../components/AuthCard.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useForm } from '../utils/useForm.js';
import { validateForgotPassword } from '../utils/validation.js';

export default function ForgotPasswordPage() {
  const { supportContact } = useSettings().settings;
  const form = useForm({ email: '' }, validateForgotPassword, ({ email }) => requestPasswordReset(email));
  if (form.saved) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <div role="status">
          <h1 className="text-2xl font-semibold">E-Mail prüfen</h1>
          <p className="mt-2 mb-6 text-sm text-navy-600">Falls zu dieser Adresse ein aktives Konto besteht, erhalten Sie in Kürze einen Link. Er gilt 60 Minuten. Sehen Sie auch im Spam-Ordner nach.</p>
        </div>
        <Button to="/login">Zur Anmeldung</Button>
      </Card>
    );
  }
  return (
    <AuthCard
      title="Passwort vergessen"
      intro="Wir senden Ihnen einen Link, mit dem Sie ein neues Passwort festlegen."
      submitLabel="Link anfordern"
      form={form}
      footer={
        <>
          <Link to="/login" className="font-semibold text-navy-800 underline">Zurück zur Anmeldung</Link>
          {supportContact && <span className="mt-2 block wrap-anywhere">Hilfe: {supportContact}</span>}
        </>
      }
    >
      <Field label="E-Mail-Adresse" type="email" autoComplete="email" {...form.field('email')} />
    </AuthCard>
  );
}
