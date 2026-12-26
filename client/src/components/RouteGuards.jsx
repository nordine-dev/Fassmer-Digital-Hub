import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ForbiddenPage from '../pages/ForbiddenPage.jsx';
import ForcedPasswordPage from '../pages/ForcedPasswordPage.jsx';
import { can } from '../utils/permissions.js';
import AppLayout from './layout/AppLayout.jsx';
import DemoNotice from './layout/DemoNotice.jsx';
import PublicLayout from './layout/PublicLayout.jsx';
import Alert from './ui/Alert.jsx';
import Button from './ui/Button.jsx';
import Loading from './ui/Loading.jsx';

/** Shows its pages only to signed-in users. The API enforces the same rule. */
export function RequireAuth() {
  const { user, status, signedOut, restoreSession, logout } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <Loading label="Anmeldung wird geprüft" />;
  if (status === 'error') {
    return (
      <>
        <DemoNotice />
        <div className="mx-auto max-w-lg space-y-4 px-4 py-20">
          <Alert>Der Server kann Ihre Anmeldung derzeit nicht bestätigen.</Alert>
          <div className="flex gap-3">
            <Button onClick={restoreSession}>Erneut versuchen</Button>
            <Button variant="secondary" onClick={logout}>Abmelden</Button>
          </div>
        </div>
      </>
    );
  }
  if (user?.mustChangePassword) return <><DemoNotice /><ForcedPasswordPage /></>;
  return user ? <AppLayout /> : <Navigate to="/login" replace state={signedOut ? null : { from: location }} />;
}

/** Pages of an area that not every role may use. */
export function RequireAccess({ area }) {
  return can(useAuth().user, area) ? <Outlet /> : <ForbiddenPage />;
}

/** Sign-in pages: signed-in users go on to the page they originally wanted. */
export function GuestOnly() {
  const { user, status } = useAuth();
  const from = useLocation().state?.from;
  if (status === 'loading') return <Loading label="Anmeldung wird geprüft" />;
  return user ? <Navigate to={from ? `${from.pathname}${from.search}` : '/dashboard'} replace /> : <Outlet />;
}

/** Pages for everyone, shown in the frame that fits the visitor. */
export function AnyVisitor() {
  return useAuth().user ? <AppLayout /> : <PublicLayout />;
}
