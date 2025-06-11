import api from './api';

export const authService = {
  async login(credentials) {
  const response = await api.post('/auth/login', credentials);
  console.log('Login response:', response.data); // Agrega este log
  return {
    token: response.data.token,
    user: {
      id: response.data.id,
      nombre: response.data.name,
      email: response.data.email,
      isAdmin: response.data.isAdmin,
      isOrgOwner: response.data.isOrgOwner
    }
  };
},

  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/usuarios/me'); // <-- Cambiado aquí
    return response.data;
  },

  async updateProfile(userData) {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  async refreshToken() {
    const response = await api.post('/auth/refresh');
    return response.data;
  },

  async logout() {
    await api.post('/auth/logout');
  },
};