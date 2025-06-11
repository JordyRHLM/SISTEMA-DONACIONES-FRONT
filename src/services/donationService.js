import api from './api';

export const donationService = {
  async createDonation(donationData) {
    try {
      const response = await api.post('/donaciones', donationData);
      return response.data;
    } catch (error) {
      console.error("Error in createDonation:", error);
      throw error;
    }
  },

  async getUserDonations(userId) {
    try {
      const response = await api.get(`/donaciones/usuario/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error in getUserDonations:", error);
      throw error;
    }
  },

  async getOrganizationDonations(organizationId) {
    try {
      const response = await api.get(`/donaciones/organizacion/${organizationId}`);
      return response.data;
    } catch (error) {
      console.error("Error in getOrganizationDonations:", error);
      throw error;
    }
  },

  async getAllDonations(filters = {}) {
    try {
      const params = new URLSearchParams(filters);
      const response = await api.get(`/donaciones?${params}`);
      return response.data;
    } catch (error) {
      console.error("Error in getAllDonations:", error);
      throw error;
    }
  },

  async updateDonationStatus(id, status) {
    try {
      const response = await api.patch(`/donaciones/${id}/estado`, { estado: status });
      return response.data;
    } catch (error) {
      console.error("Error in updateDonationStatus:", error);
      throw error;
    }
  },

  async getDonationById(id) {
    try {
      const response = await api.get(`/donaciones/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error in getDonationById:", error);
      throw error;
    }
  },

  async exportDonations(filters = {}) {
    try {
      const params = new URLSearchParams(filters);
      const response = await api.get(`/donaciones/export?${params}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error("Error in exportDonations:", error);
      throw error;
    }
  },
};