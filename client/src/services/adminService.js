import api from './api';

export const adminService = {
  async getUsers() {
    const { data } = await api.get('/admin/users');
    return data;
  },

  async getEvents() {
    const { data } = await api.get('/admin/events');
    return data;
  },
};
