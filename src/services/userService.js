import api from './api';

export const userService = {
  // Obtener todos los usuarios (solo para admin)
  async getAllUsers() {
    const response = await api.get('/usuarios');
    return response.data;
  },

  // Obtener usuario por ID (solo para admin)
  async getUserById(id) {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  // Obtener el usuario actual (requiere autenticación)
  async getCurrentUser() {
    const response = await api.get('/usuarios/me');
    return response.data;
  },

  // Crear usuario (solo para admin)
  async createUser(data) {
    const response = await api.post('/usuarios', data);
    return response.data;
  },

  // Actualizar usuario (solo para admin)
  async updateUser(id, data) {
    const response = await api.put(`/usuarios/${id}`, data);
    return response.data;
  },

  // Eliminar usuario (admin o el propio usuario)
  async deleteUser(id) {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  },
};