import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { NotificationProvider } from './components/shared/NotificationProvider';
import { Toaster } from './components/ui/sonner';
import { AdminRoutes } from './features/admin/AdminRoutes';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { VerifyEmailPage } from './features/auth/VerifyEmailPage';
import { CitizenRoutes } from './features/citizen/CitizenRoutes';
import { LandingPage } from './features/landing/LandingPage';
import { NotificationsPage } from './features/notifications/NotificationsPage';
import { OfficerRoutes } from './features/officer/OfficerRoutes';
import { ProfilePage } from './features/profile/ProfilePage';
import { Layout } from './layout/Layout';
import { restoreAuthThunk } from './store/authSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

const RequireAuth: React.FC<{
  children: React.ReactElement;
  roles?: string[];
}> = ({ children, roles }) => {
  const { user, loading, accessToken } = useAppSelector(state => state.auth);

  // If we have a token but no user yet, we're still loading
  if (accessToken && !user && loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { accessToken, user, loading } = useAppSelector(state => state.auth);
  const authRestoredRef = React.useRef(false);
  const [isInitializing, setIsInitializing] = React.useState(true);

  // Restore auth state on app load
  useEffect(() => {
    // Only attempt restoration once
    if (authRestoredRef.current) return;

    if (accessToken && !user) {
      authRestoredRef.current = true;
      dispatch(restoreAuthThunk()).finally(() => {
        setIsInitializing(false);
      });
    } else {
      authRestoredRef.current = true;
      setIsInitializing(false);
    }
  }, [dispatch, accessToken, user]);

  // Show loading screen while initializing auth
  if (isInitializing || (accessToken && !user && loading)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <NotificationProvider>
      <Toaster richColors position="top-right" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          path="/*"
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          {/* Profile - Accessible by all authenticated users */}
          <Route path="profile" element={<ProfilePage />} />

          {/* Notifications - Accessible by all authenticated users */}
          <Route path="notifications" element={<NotificationsPage />} />

          {/* Citizen */}
          <Route path="citizen/*" element={<CitizenRoutes />} />

          {/* Officer */}
          <Route
            path="officer/*"
            element={
              <RequireAuth roles={['officer', 'admin']}>
                <OfficerRoutes />
              </RequireAuth>
            }
          />

          {/* Admin */}
          <Route
            path="admin/*"
            element={
              <RequireAuth roles={['admin']}>
                <AdminRoutes />
              </RequireAuth>
            }
          />
        </Route>
      </Routes>
    </NotificationProvider>
  );
};
