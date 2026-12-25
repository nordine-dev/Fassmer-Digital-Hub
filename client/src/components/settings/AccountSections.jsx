import { useState } from 'react';
import { endOtherSessions, updateProfile } from '../../api/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { readApiError } from '../../utils/apiError.js';
import { formatDate, formatDateTime } from '../../utils/format.js';
import { label } from '../../utils/labels.js';
import { useForm } from '../../utils/useForm.js';
import { validateProfile } from '../../utils/validation.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import DetailList from '../ui/DetailList.jsx';
import Field from '../ui/Field.jsx';
import FormCard from '../ui/FormCard.jsx';
import ChangePasswordForm from './ChangePasswordForm.jsx';

export function ProfileSection() {
  const { user, updateUser } = useAuth();
  const form = useForm({ name: user.name, phone: user.phone ?? '', jobTitle: user.jobTitle ?? '' }, validateProfile, async (values) => updateUser(await updateProfile(values)));
  return (
    <>
      <FormCard title="Mein Profil" form={form}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" maxLength={80} autoComplete="name" {...form.field('name')} />
          <Field label="Position" maxLength={80} {...form.field('jobTitle')} />
          <Field label="Telefon" type="tel" maxLength={40} autoComplete="tel" {...form.field('phone')} />
        </div>
      </FormCard>
      <Card>
        <h2 className="text-lg font-semibold">Mein Konto</h2>
        <p className="mt-1 text-sm text-navy-600">E-Mail-Adresse und Rolle kann nur die Administration ändern.</p>
        <DetailList items={[['E-Mail-Adresse', user.email], ['Rolle', label(user.role)], ['Angelegt am', formatDate(user.createdAt)], ['Letzte Anmeldung', user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Unbekannt']]} />
      </Card>
    </>
  );
}

export function SecuritySection() {
  const { startSession } = useAuth();
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const endSessions = async () => {
    setState({ busy: true, error: '', done: false });
    try {
      startSession(await endOtherSessions());
      setState({ busy: false, error: '', done: true });
    } catch (error) {
      setState({ busy: false, error: readApiError(error).message, done: false });
    }
  };
  return (
    <>
      <ChangePasswordForm />
      <Card>
        <h2 className="text-lg font-semibold">Andere Geräte abmelden</h2>
        <p className="mt-1 text-sm text-navy-600">Beendet alle Sitzungen Ihres Kontos außer dieser. Sinnvoll, wenn Sie sich an einem fremden Gerät nicht abgemeldet haben.</p>
        {state.error && <div className="mt-4"><Alert>{state.error}</Alert></div>}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Button variant="secondary" onClick={endSessions} disabled={state.busy}>Andere Geräte abmelden</Button>
          <span role="status" className="text-sm font-medium text-emerald-800">{state.done && 'Alle anderen Sitzungen wurden beendet'}</span>
        </div>
      </Card>
    </>
  );
}
