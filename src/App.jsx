import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { MotionConfig } from 'framer-motion';
import { store } from '@/store';
import { forceLogout } from '@/store/slices/authSlice';
import { registerUnauthorizedHandler } from '@/services/apiClient';
import { ThemeProvider } from '@/context/ThemeContext';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppRoutes } from '@/routes/AppRoutes';

function AuthInterceptorBridge({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      dispatch(forceLogout({ expired: true }));
    });
    return () => registerUnauthorizedHandler(null);
  }, [dispatch]);

  return children;
}

export function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
          <MotionConfig reducedMotion="user">
            <BrowserRouter>
              <AuthInterceptorBridge>
                <AppRoutes />
              </AuthInterceptorBridge>
            </BrowserRouter>
          </MotionConfig>
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
