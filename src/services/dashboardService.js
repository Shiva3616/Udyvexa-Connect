import { apiClient } from './apiClient';

export const dashboardService = {
  async getMetrics({ year, month }) {
    const { data } = await apiClient.get('/dashboard', { params: { year, month } });
    return data;
  },
};
