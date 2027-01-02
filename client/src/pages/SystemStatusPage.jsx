import { Navigate } from 'react-router-dom';
import StatusSection from '../components/settings/StatusSection.jsx';
import { useAuth } from '../context/AuthContext.jsx';

/** For guests, also while the sign-in service is down. Everyone else finds the status in the settings. */
export default function SystemStatusPage() {
  return useAuth().user ? <Navigate to="/settings/systemstatus" replace /> : <StatusSection standalone />;
}
