import { Link, useLocation } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import Field from '../components/ui/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { validateRegistration } from '../utils/validation.js';

const EMPTY = { name: '', email: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const { register } = useAuth();
  const { state } = useLocation();
  const form = useForm(EMPTY, validateRegistration, ({ name, email, password }) => register({ name, email, password }));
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
