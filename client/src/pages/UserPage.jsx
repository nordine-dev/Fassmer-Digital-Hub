import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { changeRole, changeStatus, deleteUser, getUser, listAudit, resetPassword, updateUser } from '../api/users.js';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import DetailList from '../components/ui/DetailList.jsx';
import Field from '../components/ui/Field.jsx';
import FormCard from '../components/ui/FormCard.jsx';
import LoadState from '../components/ui/LoadState.jsx';
import RecentSection from '../components/ui/RecentSection.jsx';
import AuditList from '../components/users/AuditList.jsx';
import TemporaryPassword from '../components/users/TemporaryPassword.jsx';
import UserFields from '../components/users/UserFields.jsx';
import { RoleLabel, UserAvatar } from '../components/users/UserIdentity.jsx';
import UserStatusBadge from '../components/users/UserStatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { readApiError } from '../utils/apiError.js';
import { formatDateTime } from '../utils/format.js';
import { useForm } from '../utils/useForm.js';
import { useLoad } from '../utils/useLoad.js';
import { USER_ROLES } from '../utils/userOptions.js';
import { validateRole, validateUser } from '../utils/validation.js';

const ROLE_HINTS = {
  inspector: 'Boote verwalten, Prüfungen durchführen und eigene Mängel bearbeiten',
  technician: 'Zugewiesene Mängel sehen, bearbeiten und als behoben markieren',
  admin: 'Vollständiger Zugriff auf alle Funktionen, Benutzer und Einstellungen',
};

function DetailsForm({ user, onChange }) {
  const { name, email, jobTitle = '', phone = '' } = user;
  const form = useForm({ name, email, jobTitle, phone }, validateUser, async (values) => onChange(await updateUser(user._id, values)));
  return <FormCard title="Benutzerdaten" form={form}><div className="grid gap-5 sm:grid-cols-2"><UserFields form={form} /></div></FormCard>;
}

function RoleForm({ user, onChange }) {
  const form = useForm({ role: user.role }, validateRole, async ({ role }) => onChange(await changeRole(user._id, role)));
  const role = form.field('role');
  return (
    <FormCard title="Rolle" intro="Eine Änderung gilt sofort, auch in laufenden Sitzungen." form={form} submitLabel="Rolle ändern">
      <Field label="Rolle" options={USER_ROLES} hint={ROLE_HINTS[role.value]} {...role} />
    </FormCard>
  );
}

function AccessCard({ user, onChange, onPassword }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState({ open: '', busy: false, error: '' });
  const close = () => setDialog({ open: '', busy: false, error: '' });
  const confirm = (open, work) => async () => {
    setDialog({ open, busy: true, error: '' });
    try {
      await work();
      close();
    } catch (error) {
      setDialog({ open, busy: false, error: readApiError(error).message });
    }
  };
  const show = (name) => ({ open: dialog.open === name, busy: dialog.busy, error: dialog.open === name ? dialog.error : '', onCancel: close });
  const statusTitle = user.active ? 'Konto deaktivieren' : 'Konto aktivieren';
  return (
    <Card>
      <h2 className="text-lg font-semibold">Zugang</h2>
      <p className="mt-1 text-sm text-navy-600">Löschen lässt sich nur ein Konto ohne Boote, Prüfungen und Mängel. Andere Konten können Sie deaktivieren, damit die Daten ihrem Verfasser zugeordnet bleiben.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setDialog({ open: 'password', busy: false, error: '' })}>Passwort zurücksetzen</Button>
        <Button variant={user.active ? 'danger' : 'primary'} onClick={() => setDialog({ open: 'status', busy: false, error: '' })}>{statusTitle}</Button>
        <Button variant="danger" onClick={() => setDialog({ open: 'delete', busy: false, error: '' })}><Trash2 size={16} aria-hidden="true" />Konto löschen</Button>
      </div>
      <ConfirmDialog
        {...show('password')} title="Passwort zurücksetzen?" confirmLabel="Zurücksetzen" confirmVariant="primary"
        onConfirm={confirm('password', async () => {
          const result = await resetPassword(user._id);
          onPassword(result.temporaryPassword);
          onChange(result.user);
        })}
      >
        <p>{user.name} wird überall abgemeldet und erhält ein temporäres Passwort. Das bisherige Passwort gilt nicht mehr.</p>
      </ConfirmDialog>
      <ConfirmDialog {...show('status')} title={`${statusTitle}?`} confirmLabel={user.active ? 'Deaktivieren' : 'Aktivieren'} confirmVariant={user.active ? 'danger' : 'primary'} onConfirm={confirm('status', async () => onChange(await changeStatus(user._id, !user.active)))}>
        <p>{user.active ? `${user.name} wird sofort überall abgemeldet und kann sich nicht mehr anmelden. Alle Daten bleiben erhalten.` : `${user.name} kann sich danach wieder anmelden.`}</p>
      </ConfirmDialog>
      <ConfirmDialog
        {...show('delete')} title="Konto löschen?" confirmLabel="Endgültig löschen"
        onConfirm={confirm('delete', async () => {
          await deleteUser(user._id);
          navigate('/users', { replace: true });
        })}
      >
        <p>Das Konto von {user.name} wird endgültig gelöscht. Das lässt sich nicht rückgängig machen.</p>
      </ConfirmDialog>
    </Card>
  );
}

function UserContent({ user, onUpdate }) {
  const { user: self, updateUser: updateSelf } = useAuth();
  const [password, setPassword] = useState('');
  const [version, setVersion] = useState(0); // reloads the history after every change
  const own = self._id === user._id;
  const change = (updated) => {
    onUpdate(updated);
    if (own) updateSelf(updated);
    setVersion((n) => n + 1);
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <UserAvatar user={user} className="size-14 text-lg" />
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{user.name}</h1>
        <UserStatusBadge user={user} />
      </div>
      <div className="mt-6 space-y-6">
        {password && <TemporaryPassword user={user} password={password} />}
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <DetailsForm user={user} onChange={change} />
          <div className="space-y-6">
            <Card>
              <h2 className="text-lg font-semibold">Konto</h2>
              <DetailList items={[['Rolle', <RoleLabel key="role" role={user.role} />], ['Angelegt am', formatDateTime(user.createdAt)], ['Letzte Anmeldung', user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Unbekannt'], ['Zuletzt geändert am', formatDateTime(user.updatedAt)]]} />
            </Card>
            {own ? (
              <p className="text-sm text-navy-600">Dies ist Ihr eigenes Konto. Rolle und Status kann nur eine andere Person mit Administratorrechten ändern. Ihr Passwort ändern Sie in den Einstellungen.</p>
            ) : (
              <>
                <RoleForm key={user.role} user={user} onChange={change} />
                <AccessCard user={user} onChange={change} onPassword={setPassword} />
              </>
            )}
          </div>
        </div>
      </div>
      <RecentSection title="Änderungsverlauf" load={(signal) => listAudit({ target: user._id, limit: 20 }, signal)} loadKey={`${user._id}-${version}`} empty="Für dieses Konto sind keine Änderungen protokolliert.">
        {({ entries }) => <AuditList entries={entries} />}
      </RecentSection>
    </>
  );
}

export default function UserPage() {
  const { id } = useParams();
  const state = useLoad((signal) => getUser(id, signal), id);
  return (
    <>
      <BackLink to="/users">Alle Benutzer</BackLink>
      <LoadState state={state} label="Benutzer wird geladen" />
      {state.data && <UserContent key={id} user={state.data} onUpdate={state.setData} />}
    </>
  );
}
