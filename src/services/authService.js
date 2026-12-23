import { apiClient } from './apiClient';

export const authService = {
  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },
  async forgotPassword(payload) {
    const { data } = await apiClient.post('/auth/forgot-password', payload);
    return data;
  },
  async resetPassword(payload) {
    const { data } = await apiClient.post('/auth/reset-password', payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await apiClient.post('/auth/change-password', payload);
    return data;
  },
  async logout() {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },
  async uploadAvatar(avatarUrl) {
    const { data } = await apiClient.put('/profile/avatar', { avatarUrl });
    return data;
  },
  async removeAvatar() {
    const { data } = await apiClient.delete('/profile/avatar');
    return data;
  },
};
