import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { clientsService } from '@/services/clientsService';
import { extractApiError } from '@/services/apiClient';

export const fetchClients = createAsyncThunk('clients/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await clientsService.fetchAll();
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const addClient = createAsyncThunk('clients/add', async (payload, { rejectWithValue }) => {
  try {
    return await clientsService.createClient(payload);
  } catch (error) {
    return rejectWithValue(extractApiError(error));
  }
});

export const updateClientApproval = createAsyncThunk(
  'clients/updateApproval',
  async ({ clientId, approval }, { rejectWithValue }) => {
    try {
      return await clientsService.updateApproval(clientId, approval);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

export const sendClientMessage = createAsyncThunk(
  'clients/sendMessage',
  async ({ clientName, message }, { rejectWithValue }) => {
    try {
      return await clientsService.sendMessage(clientName, message);
    } catch (error) {
      return rejectWithValue(extractApiError(error));
    }
  }
);

const clientsSlice = createSlice({
  name: 'clients',
  initialState: {
    items: [],
    conversations: {},
    selectedClientId: null,
    activeChatClient: 'Rahul Kumar',
    loading: false,
    loaded: false,
    error: null,
  },
  reducers: {
    selectClient(state, action) {
      state.selectedClientId = action.payload;
      const found = state.items.find((c) => c.id === action.payload);
      if (found) {
        state.activeChatClient = found.clientName;
      }
    },
    clearSelectedClient(state) {
      state.selectedClientId = null;
    },
    setActiveChatClient(state, action) {
      state.activeChatClient = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.items = action.payload.clients || [];
        state.conversations = action.payload.conversations || {};
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.payload || 'Failed to load clients.';
      })
      .addCase(addClient.fulfilled, (state, action) => {
        state.items.push(action.payload);
        if (!state.conversations[action.payload.clientName]) {
          state.conversations[action.payload.clientName] = [];
        }
      })
      .addCase(updateClientApproval.fulfilled, (state, action) => {
        const idx = state.items.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(sendClientMessage.fulfilled, (state, action) => {
        const { clientName, message } = action.payload;
        if (!state.conversations[clientName]) {
          state.conversations[clientName] = [];
        }
        state.conversations[clientName].push(message);
      });
  },
});

export const { selectClient, clearSelectedClient, setActiveChatClient } = clientsSlice.actions;
export default clientsSlice.reducer;
