import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/login';
import DashboardPage from '../pages/dashboard';
import CalendarPage from '../pages/calendar';
import DaycarePage from '../pages/daycare';
import TrainingPage from '../pages/training';
import CallbackPage from '../pages/callback';
import { StaffRole, useStaffAuth } from '@/contexts/StaffAuthContext';
import RoleChooser from './pages/RoleChooser';
import FrontDeskPage from './pages/FrontDesk';
import FrontDeskErrorBoundary from '@/components/FrontDeskErrorBoundary';
import StaffLayout from '../components/StaffLayout';
import ActiveStays from './pages/ActiveStays';
import GroomingSchedule from './pages/GroomingSchedule';
import TrainingSchedule from './pages/TrainingSchedule';
import StoreOrders from './pages/StoreOrders';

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
    return '/dashboard';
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
      element={<Navigate to="/frontdesk/queue" replace />}
    />
    <Route
      path="/frontdesk/:section"
      element={
        <RequireAuth requireRole="frontdesk">
          <StaffLayout>
            <FrontDeskErrorBoundary>
              <FrontDeskPage />
            </FrontDeskErrorBoundary>
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route
      path="/daycare"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <DaycarePage />
        </RequireAuth>
      }
    />
    <Route
      path="/training"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <TrainingPage />
        </RequireAuth>
      }
    />
    <Route
      path="/dashboard"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <DashboardPage />
        </RequireAuth>
      }
    />
    <Route
      path="/calendar"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <StaffLayout>
            <CalendarPage />
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route
      path="/grooming/schedule"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <StaffLayout>
            <GroomingSchedule />
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route
      path="/training/schedule"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <StaffLayout>
            <TrainingSchedule />
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route
      path="/stays/active"
      element={
        <RequireAuth requireRole={['groomer', 'frontdesk']}>
          <StaffLayout>
            <ActiveStays />
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route
      path="/store/orders"
      element={
        <RequireAuth requireRole="frontdesk">
          <StaffLayout>
            <StoreOrders />
          </StaffLayout>
        </RequireAuth>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
