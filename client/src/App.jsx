import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout.jsx';
import { AnyVisitor, GuestOnly, RequireAccess, RequireAuth } from './components/RouteGuards.jsx';
import AssistantPage from './pages/AssistantPage.jsx';
import BoatDetailPage from './pages/BoatDetailPage.jsx';
import BoatFormPage from './pages/BoatFormPage.jsx';
import BoatsPage from './pages/BoatsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import InspectionPage from './pages/InspectionPage.jsx';
import InspectionsPage from './pages/InspectionsPage.jsx';
import IssuePage from './pages/IssuePage.jsx';
import IssuesPage from './pages/IssuesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NewInspectionPage from './pages/NewInspectionPage.jsx';
import NewUserPage from './pages/NewUserPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import SystemStatusPage from './pages/SystemStatusPage.jsx';
import UserPage from './pages/UserPage.jsx';
import UsersPage from './pages/UsersPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route element={<GuestOnly />}>
        <Route element={<PublicLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>
      {/* Not guest-only: the emailed link must also work while someone is signed in. */}
      <Route element={<PublicLayout />}>
        <Route path="reset-password" element={<ResetPasswordPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route element={<RequireAccess area="boats" />}>
          <Route path="boats" element={<BoatsPage />} />
          <Route path="boats/new" element={<BoatFormPage key="new" />} />
          <Route path="boats/:id" element={<BoatDetailPage />} />
          <Route path="boats/:id/edit" element={<BoatFormPage key="edit" />} />
        </Route>
        <Route element={<RequireAccess area="inspections" />}>
          <Route path="inspections" element={<InspectionsPage />} />
          <Route path="inspections/new" element={<NewInspectionPage />} />
          <Route path="inspections/:id" element={<InspectionPage />} />
        </Route>
        <Route path="problems" element={<IssuesPage />} />
        <Route path="problems/:id" element={<IssuePage />} />
        <Route element={<RequireAccess area="assistant" />}>
          <Route path="assistant" element={<AssistantPage />} />
        </Route>
        <Route element={<RequireAccess area="users" />}>
          <Route path="users" element={<UsersPage />} />
          <Route path="users/new" element={<NewUserPage />} />
          <Route path="users/:id" element={<UserPage />} />
        </Route>
        <Route path="settings/:section?" element={<SettingsPage />} />
      </Route>
      <Route element={<AnyVisitor />}>
        <Route path="status" element={<SystemStatusPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
