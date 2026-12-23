import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { projectsService } from '@/services/projectsService';
import { extractApiError } from '@/services/apiClient';

export const fetchProjects = createAsyncThunk('projects/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await projectsService.fetchAll();
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const addProject = createAsyncThunk('projects/add', async (payload, { rejectWithValue }) => {
  try {
    return await projectsService.createProject(payload);
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const saveProjectAssignment = createAsyncThunk(
  'projects/saveAssignment',
  async ({ projectId, assignment }, { rejectWithValue }) => {
    try {
      return await projectsService.saveAssignment(projectId, assignment);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    items: [],
    assignments: {},
    metrics: {},
    selectedProjectId: null,
    loading: false,
    loaded: false,
    error: null,
  },
  reducers: {
    selectProject(state, action) {
      state.selectedProjectId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.items = action.payload.projects || [];
        state.assignments = action.payload.assignments || {};
        state.metrics = action.payload.metrics || {};
        if (!state.selectedProjectId && state.items.length > 0) {
          state.selectedProjectId = state.items[0].id;
        }
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload || 'Failed to load projects.';
      })
      .addCase(addProject.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.metrics[action.payload.id] = {
          completedDate: action.payload.status === 'Completed' ? action.payload.deadline : null,
        };
        state.selectedProjectId = action.payload.id;
      })
      .addCase(saveProjectAssignment.fulfilled, (state, action) => {
        state.assignments[action.payload.projectId] = action.payload.assignment;
      });
  },
});

export const { selectProject } = projectsSlice.actions;
export default projectsSlice.reducer;
