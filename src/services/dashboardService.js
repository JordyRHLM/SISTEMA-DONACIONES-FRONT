import api from './api';

export const dashboardService = {
  async getStats() {
    try {
      const response = await api.get('/dashboard/stats');
      return {
        success: true,
        data: {
          totalDonations: response.data.totalDonations,
          activeCampaigns: response.data.activeCampaigns,
          totalVolunteers: response.data.totalVolunteers,
          organizationsHelped: response.data.organizationsHelped,
        },
      };
    } catch (error) {
      console.error('Error in dashboardService.getStats:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch dashboard data',
      };
    }
  },
};