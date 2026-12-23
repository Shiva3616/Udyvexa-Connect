import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleGuard } from './RoleGuard';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PageLoader } from '@/components/common/PageLoader';
import { ROUTE_ACCESS } from '@/utils/permissions';

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const ClientsPage = lazy(() => import('@/pages/ClientsPage'));
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const RolesPage = lazy(() => import('@/pages/RolesPage'));
const ProgressPage = lazy(() => import('@/pages/ProgressPage'));
const CompletedPage = lazy(() => import('@/pages/CompletedPage'));
const TransactionsPage = lazy(() => import('@/pages/TransactionsPage'));
const UnauthorizedPage = lazy(() => import('@/pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader fullScreen label="Loading Udyvexa..." />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/dashboard"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/dashboard']}>
                  <DashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/clients"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/clients']}>
                  <ClientsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/projects"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/projects']}>
                  <ProjectsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/roles"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/roles']}>
                  <RolesPage />
                </RoleGuard>
              }
            />
            <Route
              path="/progress"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/progress']}>
                  <ProgressPage />
                </RoleGuard>
              }
            />
            <Route
              path="/completed"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/completed']}>
                  <CompletedPage />
                </RoleGuard>
              }
            />
            <Route
              path="/transactions"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/transactions']}>
                  <TransactionsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/payments"
              element={
                <RoleGuard allowedRoles={ROUTE_ACCESS['/payments']}>
                  <TransactionsPage />
                </RoleGuard>
              }
            />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
