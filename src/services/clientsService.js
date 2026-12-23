import { apiClient } from './apiClient';

export const clientsService = {
  async fetchAll() {
    const { data } = await apiClient.get('/clients');
    return data;
  },
  async createClient(payload) {
    const { data } = await apiClient.post('/clients', payload);
    return data;
  },
  async updateApproval(clientId, approval) {
    const { data } = await apiClient.patch(`/clients/${encodeURIComponent(clientId)}/approval`, {
      approval,
    });
    return data;
  },
  async sendMessage(clientName, message) {
    const { data } = await apiClient.post(`/clients/${encodeURIComponent(clientName)}/messages`, {
      message,
    });
    return data;
  },
};
