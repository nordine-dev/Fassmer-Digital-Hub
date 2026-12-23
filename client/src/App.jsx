import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout.jsx';
import { AnyVisitor, GuestOnly, RequireAuth } from './components/RouteGuards.jsx';
import AssistantPage from './pages/AssistantPage.jsx';
import BoatDetailPage from './pages/BoatDetailPage.jsx';
import BoatFormPage from './pages/BoatFormPage.jsx';
import BoatsPage from './pages/BoatsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import InspectionPage from './pages/InspectionPage.jsx';
import InspectionsPage from './pages/InspectionsPage.jsx';
import IssuePage from './pages/IssuePage.jsx';
import IssuesPage from './pages/IssuesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NewInspectionPage from './pages/NewInspectionPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SystemStatusPage from './pages/SystemStatusPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route element={<GuestOnly />}>
        <Route element={<PublicLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="boats" element={<BoatsPage />} />
        <Route path="boats/new" element={<BoatFormPage key="new" />} />
        <Route path="boats/:id" element={<BoatDetailPage />} />
        <Route path="boats/:id/edit" element={<BoatFormPage key="edit" />} />
        <Route path="inspections" element={<InspectionsPage />} />
        <Route path="inspections/new" element={<NewInspectionPage />} />
        <Route path="inspections/:id" element={<InspectionPage />} />
        <Route path="problems" element={<IssuesPage />} />
        <Route path="problems/:id" element={<IssuePage />} />
        <Route path="assistant" element={<AssistantPage />} />
      </Route>
      <Route element={<AnyVisitor />}>
        <Route path="status" element={<SystemStatusPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
