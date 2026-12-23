import { apiClient } from './apiClient';

export const projectRequestsService = {
  async submit(payload) {
    const { data } = await apiClient.post('/project-requests', payload);
    return data;
  },
  async fetchMine() {
    const { data } = await apiClient.get('/project-requests/mine');
    return data;
  },
  async saveMine(payload) {
    const { data } = await apiClient.put('/project-requests/mine', payload);
    return data;
  },
  async fetchAll() {
    const { data } = await apiClient.get('/project-requests');
    return data;
  },
  async markReviewed(requestId) {
    const { data } = await apiClient.patch(
      `/project-requests/${encodeURIComponent(requestId)}/review`
    );
    return data;
  },
};
