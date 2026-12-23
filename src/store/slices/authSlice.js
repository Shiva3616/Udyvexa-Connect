import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '@/services/authService';
import { extractApiError } from '@/services/apiClient';
import { isTokenExpired, getTokenExpiryMs } from '@/utils/token';
import {
  STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
  removeStorage,
  readStorage,
  clearLegacyAuthFlags,
} from '@/utils/storage';

export function loadInitialAuthState() {
  const session = readJsonStorage(STORAGE_KEYS.AUTH_SESSION, null, 'session');
  const base = { loading: false, error: null, statusMessage: null };
  if (!session?.token) {
    return {
      ...base,
      token: null,
      user: null,
      expiresAt: null,
      isAuthenticated: false,
      expiredNotice: false,
    };
  }
  if (isTokenExpired(session.token)) {
    removeStorage(STORAGE_KEYS.AUTH_SESSION, 'session');
    clearLegacyAuthFlags();
    return {
      ...base,
      token: null,
      user: null,
      expiresAt: null,
      isAuthenticated: false,
      expiredNotice: true,
    };
  }
  const avatarUrl = readStorage(STORAGE_KEYS.PROFILE_IMAGE, null);
  const passwordUpdatedAt = readStorage(STORAGE_KEYS.PASSWORD_UPDATED_AT, null);
  return {
    ...base,
    token: session.token,
    user: {
      ...session.user,
      avatarUrl: avatarUrl || session.user?.avatarUrl || null,
      passwordUpdatedAt: passwordUpdatedAt || session.user?.passwordUpdatedAt || null,
    },
    expiresAt: session.expiresAt || getTokenExpiryMs(session.token),
    isAuthenticated: true,
    expiredNotice: false,
  };
}

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const data = await authService.login(credentials);
    writeJsonStorage(
      STORAGE_KEYS.AUTH_SESSION,
      {
        token: data.token,
        user: data.user,
        expiresAt: data.expiresAt,
      },
      'session'
    );
    clearLegacyAuthFlags();
    return data;
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    return await authService.register(payload);
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const requestPasswordReset = createAsyncThunk(
  'auth/forgotPassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.forgotPassword(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const confirmPasswordReset = createAsyncThunk(
  'auth/resetPassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.resetPassword(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const updatePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.changePassword(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const updateAvatar = createAsyncThunk(
  'auth/updateAvatar',
  async (avatarUrl, { rejectWithValue }) => {
    try {
      return await authService.uploadAvatar(avatarUrl);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const deleteAvatar = createAsyncThunk('auth/deleteAvatar', async (_, { rejectWithValue }) => {
  try {
    return await authService.removeAvatar();
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await authService.logout();
  } catch {
    // Ignore network failures during client logout
  }
  removeStorage(STORAGE_KEYS.AUTH_SESSION, 'session');
  clearLegacyAuthFlags();
  return true;
});

const initial = loadInitialAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    clearAuthMessages(state) {
      state.error = null;
      state.statusMessage = null;
    },
    forceLogout(state, action) {
      state.token = null;
      state.user = null;
      state.expiresAt = null;
      state.isAuthenticated = false;
      state.expiredNotice = Boolean(action.payload?.expired);
      state.error = action.payload?.expired ? 'Your session has expired. Please sign in again.' : null;
      removeStorage(STORAGE_KEYS.AUTH_SESSION, 'session');
      clearLegacyAuthFlags();
    },
    clearExpiredNotice(state) {
      state.expiredNotice = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.expiresAt = action.payload.expiresAt;
        state.isAuthenticated = true;
        state.expiredNotice = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to sign in.';
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.statusMessage = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.statusMessage = action.payload.message;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to register.';
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        if (state.user) {
          state.user.passwordUpdatedAt = action.payload.passwordUpdatedAt;
          const session = readJsonStorage(STORAGE_KEYS.AUTH_SESSION, null, 'session');
          if (session) {
            writeJsonStorage(STORAGE_KEYS.AUTH_SESSION, { ...session, user: state.user }, 'session');
          }
        }
      })
      .addCase(updateAvatar.fulfilled, (state, action) => {
        if (state.user) {
          state.user.avatarUrl = action.payload.avatarUrl;
          const session = readJsonStorage(STORAGE_KEYS.AUTH_SESSION, null, 'session');
          if (session) {
            writeJsonStorage(STORAGE_KEYS.AUTH_SESSION, { ...session, user: state.user }, 'session');
          }
        }
      })
      .addCase(deleteAvatar.fulfilled, (state) => {
        if (state.user) {
          state.user.avatarUrl = null;
          const session = readJsonStorage(STORAGE_KEYS.AUTH_SESSION, null, 'session');
          if (session) {
            writeJsonStorage(STORAGE_KEYS.AUTH_SESSION, { ...session, user: state.user }, 'session');
          }
        }
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
        state.expiredNotice = false;
        state.error = null;
        state.statusMessage = null;
      });
  },
});

export const { clearAuthMessages, forceLogout, clearExpiredNotice } = authSlice.actions;
export default authSlice.reducer;
