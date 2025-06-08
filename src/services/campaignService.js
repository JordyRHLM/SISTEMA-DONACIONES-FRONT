import api from './api';

export const campaignService = {
  async getCampaigns(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/campanias?${params}`);
    return response.data;
  },

  async getCampaignById(id) {
    const response = await api.get(`/campanias/${id}`);
    return response.data;
  },

  async createCampaign(campaignData) {
    const response = await api.post('/campanias', campaignData);
    return response.data;
  },

  async updateCampaign(id, campaignData) {
    const response = await api.put(`/campanias/${id}`, campaignData);
    return response.data;
  },

  async deleteCampaign(id) {
    const response = await api.delete(`/campanias/${id}`);
    return response.data;
  },

  async getCampaignDonations(id) {
    const response = await api.get(`/campanias/${id}/recaudacion`);
    return response.data;
  },

  async updateCampaignStatus(id, status) {
    const response = await api.patch(`/campanias/${id}/estado`, { estado: status });
    return response.data;
  },
};