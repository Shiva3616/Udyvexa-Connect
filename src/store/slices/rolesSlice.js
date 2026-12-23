import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { rolesService } from '@/services/rolesService';
import { extractApiError } from '@/services/apiClient';

export const fetchRoles = createAsyncThunk('roles/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await rolesService.fetchAll();
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const addRoleMember = createAsyncThunk('roles/add', async (payload, { rejectWithValue }) => {
  try {
    return await rolesService.createMember(payload);
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

const rolesSlice = createSlice({
  name: 'roles',
  initialState: {
    members: [],
    loading: false,
    loaded: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.members = action.payload.members || [];
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload || 'Failed to load roles.';
      })
      .addCase(addRoleMember.fulfilled, (state, action) => {
        state.members.push(action.payload);
      });
  },
});

export default rolesSlice.reducer;
