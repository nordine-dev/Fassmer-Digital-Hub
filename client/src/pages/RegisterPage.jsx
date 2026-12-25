import { Link, useLocation } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { validateRegistration } from '../utils/validation.js';

const EMPTY = { name: '', email: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const { register } = useAuth();
  const { registrationOpen } = useSettings().settings;
  const { state } = useLocation();
  const form = useForm(EMPTY, validateRegistration, ({ name, email, password }) => register({ name, email, password }));
  if (!registrationOpen) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <h1 className="text-2xl font-semibold">Registrierung geschlossen</h1>
        <p className="mt-2 mb-6 text-sm text-navy-600">Konten werden von der Administration angelegt.</p>
        <Button to="/login">Zur Anmeldung</Button>
      </Card>
    );
  }
  return (
    <AuthCard
      title="Konto anlegen"
      intro="Neue Konten erhalten Prüferrechte."
      submitLabel="Konto anlegen"
      form={form}
      footer={<>Bereits registriert? <Link to="/login" state={state} className="font-semibold text-navy-800 underline">Anmelden</Link></>}
    >
      <Field label="Name" autoComplete="name" {...form.field('name')} />
      <Field label="E-Mail-Adresse" type="email" autoComplete="email" {...form.field('email')} />
      <Field label="Passwort" type="password" autoComplete="new-password" hint="Mindestens 12 Zeichen" {...form.field('password')} />
      <Field label="Passwort bestätigen" type="password" autoComplete="new-password" {...form.field('confirmPassword')} />
    </AuthCard>
  );
}
