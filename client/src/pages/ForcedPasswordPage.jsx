import ChangePasswordForm from '../components/settings/ChangePasswordForm.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/** Shown instead of every page while the account still has a temporary password. */
export default function ForcedPasswordPage() {
  const { logout } = useAuth();
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Eigenes Passwort festlegen</h1>
      <ChangePasswordForm title="Willkommen" intro="Ihr Konto hat ein temporäres Passwort. Legen Sie ein eigenes fest, um fortzufahren." currentLabel="Temporäres Passwort" />
      <Button variant="secondary" onClick={logout}>Abmelden</Button>
    </main>
  );
}
