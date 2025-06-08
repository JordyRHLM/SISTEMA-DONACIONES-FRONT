import api from './api';

export const organizationService = {
  async getOrganizations(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/organizaciones?${params}`);
    return response.data;
  },

  async getOrganizationById(id) {
    const response = await api.get(`/organizaciones/${id}`);
    return response.data;
  },

  async createOrganization(organizationData) {
    const response = await api.post('/organizaciones', organizationData);
    return response.data;
  },

  async updateOrganization(id, organizationData) {
    const response = await api.put(`/organizaciones/${id}`, organizationData);
    return response.data;
  },

  async deleteOrganization(id) {
    const response = await api.delete(`/organizaciones/${id}`);
    return response.data;
  },

  async updateOrganizationStatus(id, status) {
    const response = await api.patch(`/organizaciones/${id}/estado`, { estado: status });
    return response.data;
  },
};