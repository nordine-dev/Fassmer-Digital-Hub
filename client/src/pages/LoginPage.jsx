import { Link, useLocation } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import Field from '../components/ui/Field.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { validateLogin } from '../utils/validation.js';

export default function LoginPage() {
  const { login } = useAuth();
  const { registrationOpen, supportContact } = useSettings().settings;
  const { state } = useLocation();
  // GuestOnly redirects as soon as the user is signed in.
  const form = useForm({ email: '', password: '' }, validateLogin, login);
  return (
    <AuthCard
      title="Anmelden"
      intro="Verwaltung von Rettungsbooten und Sicherheitsausrüstung."
      submitLabel="Anmelden"
      form={form}
      footer={
        <>
          {registrationOpen ? <>Noch kein Konto? <Link to="/register" state={state} className="font-semibold text-navy-800 underline">Konto anlegen</Link></> : 'Konten werden von der Administration angelegt.'}
          {supportContact && <span className="mt-2 block wrap-anywhere">Hilfe: {supportContact}</span>}
        </>
      }
    >
      <Field label="E-Mail-Adresse" type="email" autoComplete="email" {...form.field('email')} />
      <Field label="Passwort" type="password" autoComplete="current-password" {...form.field('password')} />
      <p className="text-right text-sm"><Link to="/forgot-password" className="font-semibold text-navy-800 underline">Passwort vergessen?</Link></p>
    </AuthCard>
  );
}
