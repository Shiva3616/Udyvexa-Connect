import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { hasRole } from '@/utils/permissions';

export function RoleGuard({ allowedRoles = [], children }) {
  const { role } = useAuth();

  if (!hasRole(role, allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children || <Outlet />;
}
