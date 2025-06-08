import api from './api';

export const collaborationService = {
  async getUserCollaborations(userId) {
    const response = await api.get(`/colaboraciones/usuario/${userId}`);
    return response.data;
  },

  async getCampaignCollaborations(campaignId) {
    const response = await api.get(`/colaboraciones/campania/${campaignId}`);
    return response.data;
  },

  async createCollaboration(collaborationData) {
    const response = await api.post('/colaboraciones', collaborationData);
    return response.data;
  },

  async updateCollaboration(id, collaborationData) {
    const response = await api.put(`/colaboraciones/${id}`, collaborationData);
    return response.data;
  },

  async deleteCollaboration(id) {
    const response = await api.delete(`/colaboraciones/${id}`);
    return response.data;
  },
};