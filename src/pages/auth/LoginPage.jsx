import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';
import {
  clearAuthMessages,
  clearExpiredNotice,
  loginUser,
  registerUser,
} from '@/store/slices/authSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loading, error, statusMessage } = useSelector((state) => state.auth);

  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [prefillEmail, setPrefillEmail] = useState('');
  const [localSuccess, setLocalSuccess] = useState('');

  useDocumentTitle(mode === 'register' ? 'Register' : 'Sign In');

  const fromPath = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    return () => {
      dispatch(clearAuthMessages());
    };
  }, [dispatch]);

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const switchMode = (nextMode, preserveSuccess = false) => {
    setMode(nextMode);
    dispatch(clearAuthMessages());
    if (!preserveSuccess) setLocalSuccess('');
    if (nextMode === 'register') dispatch(clearExpiredNotice());
  };

  const handleLogin = async (values) => {
    setLocalSuccess('');
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      navigate(fromPath === '/login' ? '/dashboard' : fromPath, { replace: true });
    }
  };

  const handleRegister = async (values) => {
    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      setPrefillEmail(values.email);
      setLocalSuccess(
        result.payload?.message ||
          `Registration successful for ${values.username}! Please sign in to continue.`
      );
      switchMode('login', true);
      window.setTimeout(() => {
        document.getElementById('password')?.focus();
      }, 0);
      return true;
    }
    return false;
  };

  const modeTabs = (
    <div className="auth-mode-switch" role="tablist" aria-label="Authentication mode">
      <button
        type="button"
        className={`auth-tab-btn${mode === 'login' ? ' active' : ''}`}
        id="showLoginBtn"
        role="tab"
        aria-selected={mode === 'login'}
        onClick={() => switchMode('login', false)}
      >
        Sign In
      </button>
      <button
        type="button"
        className={`auth-tab-btn${mode === 'register' ? ' active' : ''}`}
        id="showRegisterBtn"
        role="tab"
        aria-selected={mode === 'register'}
        onClick={() => switchMode('register', false)}
      >
        Register
      </button>
    </div>
  );

  return (
    <AuthLayout
      registerActive={mode === 'register'}
      headerExtras={modeTabs}
      title={
        mode === 'register' ? (
          <>
            Create <span>Account</span>
          </>
        ) : (
          <>
            Welcome <span>Back!</span>
          </>
        )
      }
      subtitle={
        mode === 'register'
          ? 'Register as a new user to access Udyvexa'
          : 'Sign in to access your workspace'
      }
    >
      {mode === 'login' ? (
        <LoginForm
          onSubmit={handleLogin}
          onSwitchToRegister={() => switchMode('register', false)}
          defaultEmail={prefillEmail}
          serverError={error || ''}
          statusMessage={localSuccess || statusMessage || ''}
          loading={loading}
        />
      ) : (
        <RegisterForm
          onSubmit={handleRegister}
          onSwitchToLogin={() => switchMode('login', false)}
          serverError={error || ''}
          loading={loading}
        />
      )}
    </AuthLayout>
  );
}
