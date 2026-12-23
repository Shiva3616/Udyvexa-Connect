import { apiClient } from './apiClient';

export const projectsService = {
  async fetchAll() {
    const { data } = await apiClient.get('/projects');
    return data;
  },
  async createProject(payload) {
    const { data } = await apiClient.post('/projects', payload);
    return data;
  },
  async saveAssignment(projectId, assignment) {
    const { data } = await apiClient.put(`/projects/${encodeURIComponent(projectId)}/assignment`, assignment);
    return data;
  },
};
