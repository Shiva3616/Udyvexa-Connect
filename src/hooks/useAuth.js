import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { forceLogout, logoutUser } from '@/store/slices/authSlice';
import { getRemainingTokenMs, isTokenExpired } from '@/utils/token';
import { canAccessRoute, canPerform } from '@/utils/permissions';

export function useAuth() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  useEffect(() => {
    if (!auth.isAuthenticated || !auth.token) return undefined;

    if (isTokenExpired(auth.token)) {
      dispatch(forceLogout({ expired: true }));
      return undefined;
    }

    const remainingMs = getRemainingTokenMs(auth.token);
    if (!Number.isFinite(remainingMs)) return undefined;

    // Cap setTimeout to 24 days max safe 32-bit signed int
    const delay = Math.min(remainingMs, 2_000_000_000);
    const timer = window.setTimeout(() => {
      dispatch(forceLogout({ expired: true }));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [auth.isAuthenticated, auth.token, dispatch]);

  const logout = useCallback(() => dispatch(logoutUser()), [dispatch]);
  const checkRouteAccess = useCallback(
    (path) => canAccessRoute(auth.user?.role, path),
    [auth.user?.role]
  );
  const can = useCallback(
    (capability) => canPerform(auth.user?.role, capability),
    [auth.user?.role]
  );

  return {
    ...auth,
    role: auth.user?.role || null,
    logout,
    checkRouteAccess,
    can,
  };
}
