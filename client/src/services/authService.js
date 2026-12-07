import api from './api';

export const authService = {
  async register({ name, email, password, role }) {
    const payload = { name, email, password };
    if (role) payload.role = role;
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  async login({ email, password }) {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },

  async getProfile() {
    const { data } = await api.get('/auth/profile');
    return data;
  },
};
