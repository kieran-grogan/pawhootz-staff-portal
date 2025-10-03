import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/login';
import DashboardPage from '../pages/dashboard';
import CalendarPage from '../pages/calendar';
import CallbackPage from '../pages/callback';
import { StaffRole, useStaffAuth } from '@/contexts/StaffAuthContext';
import RoleChooser from './pages/RoleChooser';
import FrontDeskPage from './pages/FrontDesk';
import FrontDeskErrorBoundary from '@/components/FrontDeskErrorBoundary';

interface RequireAuthProps {
  children: React.ReactNode;
  requireRole?: StaffRole | StaffRole[];
}

const resolveRoleArray = (role: StaffRole | StaffRole[] | undefined): StaffRole[] | undefined => {
  if (!role) {
    return undefined;
  }
  return Array.isArray(role) ? role : [role];
};

const homePathForRole = (role: StaffRole | null): string => {
  if (role === 'frontdesk') {
    return '/frontdesk';
  }
  if (role === 'groomer') {
    return '/dashboard';
  }
  return '/select-role';
};

const RequireAuth: React.FC<RequireAuthProps> = ({ children, requireRole }) => {
  const { isLoggedIn, role } = useStaffAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const allowedRoles = resolveRoleArray(requireRole);
  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to={homePathForRole(role)} replace />;
  }

  return <>{children}</>;
};

const HomeRedirect: React.FC = () => {
  const { isLoggedIn, role } = useStaffAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={homePathForRole(role)} replace />;
};

const App: React.FC = () => (
  <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/callback" element={<CallbackPage />} />
    <Route
      path="/select-role"
      element={
        <RequireAuth>
          <RoleChooser />
        </RequireAuth>
      }
    />
    <Route
      path="/frontdesk"
      element={
        <RequireAuth requireRole="frontdesk">
          <FrontDeskErrorBoundary>
            <FrontDeskPage />
          </FrontDeskErrorBoundary>
        </RequireAuth>
      }
    />
    <Route
      path="/dashboard"
      element={
        <RequireAuth requireRole="groomer">
          <DashboardPage />
        </RequireAuth>
      }
    />
    <Route
      path="/calendar"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <CalendarPage />
        </RequireAuth>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;