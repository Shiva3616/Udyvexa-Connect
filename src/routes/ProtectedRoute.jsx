import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { isTokenExpired } from '@/utils/token';

export function ProtectedRoute() {
  const { isAuthenticated, token, expiredNotice } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !token || isTokenExpired(token)) {
    const query = expiredNotice ? '?reason=expired' : '';
    return <Navigate to={`/login${query}`} state={{ from: location }} replace />;
  }

  return <Outlet />;
}
