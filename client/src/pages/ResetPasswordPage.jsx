import { Link, useLocation } from 'react-router-dom';
import { resetPassword } from '../api/auth.js';
import AuthCard from '../components/AuthCard.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { validatePasswordReset } from '../utils/validation.js';

/** Opened from the emailed link, which carries the token after the #. */
export default function ResetPasswordPage() {
  const { logout } = useAuth();
  const token = useLocation().hash.slice(1);
  const form = useForm({ newPassword: '', confirmPassword: '' }, validatePasswordReset, async ({ newPassword }) => {
    await resetPassword({ token, newPassword });
    // The server has ended every session of this account.
    logout();
  });
  if (!token || form.saved) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <div role="status">
          <h1 className="text-2xl font-semibold">{form.saved ? 'Passwort geändert' : 'Link unvollständig'}</h1>
          <p className="mt-2 mb-6 text-sm text-navy-600">{form.saved ? 'Melden Sie sich jetzt mit Ihrem neuen Passwort an.' : 'Öffnen Sie den Link aus der E-Mail erneut oder fordern Sie einen neuen an.'}</p>
        </div>
        {form.saved ? <Button to="/login">Zur Anmeldung</Button> : <Button to="/forgot-password">Neuen Link anfordern</Button>}
      </Card>
    );
  }
  return (
    <AuthCard
      title="Neues Passwort festlegen"
      intro="Danach werden Sie auf allen Geräten abgemeldet."
      submitLabel="Passwort speichern"
      form={form}
      footer={<Link to="/forgot-password" className="font-semibold text-navy-800 underline">Neuen Link anfordern</Link>}
    >
      <Field label="Neues Passwort" type="password" autoComplete="new-password" hint="Mindestens 12 Zeichen" {...form.field('newPassword')} />
      <Field label="Neues Passwort bestätigen" type="password" autoComplete="new-password" {...form.field('confirmPassword')} />
    </AuthCard>
  );
}
