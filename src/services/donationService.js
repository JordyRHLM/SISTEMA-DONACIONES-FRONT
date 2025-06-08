import api from './api';

export const donationService = {
  async createDonation(donationData) {
    const response = await api.post('/donaciones', donationData);
    return response.data;
  },

  async getUserDonations(userId) {
    const response = await api.get(`/donaciones/usuario/${userId}`);
    return response.data;
  },

  async getOrganizationDonations(organizationId) {
    const response = await api.get(`/donaciones/organizacion/${organizationId}`);
    return response.data;
  },

  async getAllDonations(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/donaciones?${params}`);
    return response.data;
  },

  async updateDonationStatus(id, status) {
    const response = await api.patch(`/donaciones/${id}/estado`, { estado: status });
    return response.data;
  },

  async getDonationById(id) {
    const response = await api.get(`/donaciones/${id}`);
    return response.data;
  },

  async exportDonations(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/donaciones/export?${params}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};