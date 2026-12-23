import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/context/ThemeContext';
import { createAppStore } from '@/store';
import { createDemoJwt, decodeJwtPayload, toBase64Url } from '@/utils/token';
import { STORAGE_KEYS, writeJsonStorage } from '@/utils/storage';

export function seedAuthSession({
  email = 'admin@udyvexa.com',
  name = 'Admin',
  role = 'admin',
  expiresInMinutes = 30,
} = {}) {
  let token;
  if (expiresInMinutes < 0) {
    const nowSec = Math.floor(Date.now() / 1000);
    const header = { alg: 'none', typ: 'JWT', demo: true };
    const payload = {
      sub: `usr-${role}-${email}`,
      email,
      name,
      role,
      iat: nowSec + expiresInMinutes * 60 - 60,
      exp: nowSec + expiresInMinutes * 60,
      iss: 'udyvexa-mock-adapter',
    };
    token = `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}.demo`;
  } else {
    token = createDemoJwt({
      sub: `usr-${role}-${email}`,
      email,
      name,
      role,
      expiresInMinutes,
    });
  }
  const payload = decodeJwtPayload(token);
  const user = { id: payload.sub, name, email, role, avatarUrl: null, passwordUpdatedAt: null };
  const expiresAt = typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  writeJsonStorage(STORAGE_KEYS.AUTH_SESSION, { token, user, expiresAt }, 'session');
  return { token, user, expiresAt };
}

export function renderWithProviders(
  ui,
  { route = '/', preloadedState = undefined, store = createAppStore(preloadedState) } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <ThemeProvider>
          <MotionConfig reducedMotion="always">
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
          </MotionConfig>
        </ThemeProvider>
      </Provider>
    );
  }
  return { store, ...render(ui, { wrapper: Wrapper }) };
}
