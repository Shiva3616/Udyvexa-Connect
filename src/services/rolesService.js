import { apiClient } from './apiClient';

export const rolesService = {
  async fetchAll() {
    const { data } = await apiClient.get('/roles');
    return data;
  },
  async createMember(payload) {
    const { data } = await apiClient.post('/roles', payload);
    return data;
  },
};
