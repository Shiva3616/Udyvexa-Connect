import { apiClient } from './apiClient';

export const notificationsService = {
  async fetchAll() {
    const { data } = await apiClient.get('/notifications');
    return data;
  },
  async markRead(id) {
    const { data } = await apiClient.patch(`/notifications/${encodeURIComponent(id)}/read`);
    return data;
  },
  async markAllRead() {
    const { data } = await apiClient.post('/notifications/read-all');
    return data;
  },
};
