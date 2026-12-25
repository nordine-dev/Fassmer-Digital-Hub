import { useState } from 'react';
import { createUser } from '../api/users.js';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import Field from '../components/ui/Field.jsx';
import FormCard from '../components/ui/FormCard.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import TemporaryPassword from '../components/users/TemporaryPassword.jsx';
import UserFields from '../components/users/UserFields.jsx';
import { useForm } from '../utils/useForm.js';
import { USER_ROLES } from '../utils/userOptions.js';
import { validateNewUser } from '../utils/validation.js';

const EMPTY = { name: '', email: '', jobTitle: '', phone: '', role: '' };

export default function NewUserPage() {
  const [created, setCreated] = useState(null);
  const form = useForm(EMPTY, validateNewUser, async (values, { reset }) => {
    setCreated(await createUser(values));
    reset();
  });
  return (
    <>
      <BackLink to="/users">Alle Benutzer</BackLink>
      <PageHeader title="Benutzer anlegen" intro="Das Konto erhält ein temporäres Passwort, das bei der ersten Anmeldung geändert werden muss." />
      <div className="mt-6 max-w-3xl space-y-6">
        {created ? (
          <>
            <TemporaryPassword user={created.user} password={created.temporaryPassword} />
            <div className="flex flex-wrap gap-3">
              <Button to={`/users/${created.user._id}`}>Zum Benutzer</Button>
              <Button variant="secondary" onClick={() => setCreated(null)}>Weiteren Benutzer anlegen</Button>
            </div>
          </>
        ) : (
          <FormCard title="Neues Konto" form={form} submitLabel="Benutzer anlegen">
            <div className="grid gap-5 sm:grid-cols-2">
              <UserFields form={form} />
              <Field label="Rolle" options={USER_ROLES} placeholder="Rolle wählen" {...form.field('role')} />
            </div>
          </FormCard>
        )}
      </div>
    </>
  );
}
