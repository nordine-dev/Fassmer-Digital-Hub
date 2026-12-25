import { changePassword } from '../../api/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useForm } from '../../utils/useForm.js';
import { validatePasswordChange } from '../../utils/validation.js';
import Field from '../ui/Field.jsx';
import FormCard from '../ui/FormCard.jsx';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function ChangePasswordForm({ title = 'Passwort ändern', intro = 'Danach werden Sie auf allen anderen Geräten abgemeldet.', currentLabel = 'Aktuelles Passwort' }) {
  const { startSession } = useAuth();
  const form = useForm(EMPTY, validatePasswordChange, async ({ currentPassword, newPassword }, { reset }) => {
    const session = await changePassword({ currentPassword, newPassword });
    reset();
    startSession(session);
  });
  return (
    <FormCard title={title} intro={intro} form={form} submitLabel="Passwort ändern">
      <Field label={currentLabel} type="password" autoComplete="current-password" {...form.field('currentPassword')} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Neues Passwort" type="password" autoComplete="new-password" hint="Mindestens 12 Zeichen" {...form.field('newPassword')} />
        <Field label="Neues Passwort bestätigen" type="password" autoComplete="new-password" {...form.field('confirmPassword')} />
      </div>
    </FormCard>
  );
}
