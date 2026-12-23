import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { dashboardService } from '@/services/dashboardService';
import { extractApiError } from '@/services/apiClient';
import { getDashboardSnapshot } from '@/utils/seedData';

export const fetchDashboardMetrics = createAsyncThunk(
  'dashboard/fetchMetrics',
  async ({ year, month }, { rejectWithValue }) => {
    try {
      return await dashboardService.getMetrics({ year, month });
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

const initialYear = 2026;
const initialMonth = 12;

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    selectedYear: initialYear,
    selectedMonth: initialMonth,
    metrics: getDashboardSnapshot(initialYear, initialMonth),
    trend: [],
    loading: false,
    error: null,
  },
  reducers: {
    setDashboardPeriod(state, action) {
      state.selectedYear = action.payload.year;
      state.selectedMonth = action.payload.month;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardMetrics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedYear = action.payload.year;
        state.selectedMonth = action.payload.month;
        state.metrics = action.payload.metrics;
        state.trend = action.payload.trend || [];
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load dashboard metrics.';
      });
  },
});

export const { setDashboardPeriod } = dashboardSlice.actions;
export default dashboardSlice.reducer;
