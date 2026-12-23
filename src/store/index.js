import { configureStore } from '@reduxjs/toolkit';
import authReducer, { loadInitialAuthState } from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import clientsReducer from './slices/clientsSlice';
import projectsReducer from './slices/projectsSlice';
import rolesReducer from './slices/rolesSlice';
import notificationsReducer from './slices/notificationsSlice';

export function createAppStore(preloadedState) {
  const mergedPreloaded = preloadedState
    ? preloadedState
    : { auth: loadInitialAuthState() };

  return configureStore({
    reducer: {
      auth: authReducer,
      dashboard: dashboardReducer,
      clients: clientsReducer,
      projects: projectsReducer,
      roles: rolesReducer,
      notifications: notificationsReducer,
    },
    preloadedState: mergedPreloaded,
  });
}

export const store = createAppStore();
