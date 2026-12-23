import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { notificationsService } from '@/services/notificationsService';
import { extractApiError } from '@/services/apiClient';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await notificationsService.fetchAll();
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (id, { rejectWithValue }) => {
    try {
      return await notificationsService.markRead(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAllRead',
  async (_, { rejectWithValue }) => {
    try {
      return await notificationsService.markAllRead();
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.items = action.payload.notifications || [];
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load notifications.';
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = action.payload.notifications || [];
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        state.items = action.payload.notifications || [];
      });
  },
});

export default notificationsSlice.reducer;
