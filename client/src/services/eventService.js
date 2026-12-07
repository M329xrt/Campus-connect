import api from './api';

export const eventService = {
  async getEvents({ search = '', category = '' } = {}) {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category.trim() && category !== 'All') params.category = category.trim();
    const { data } = await api.get('/events', { params });
    return data;
  },

  async getEventById(id) {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },

  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data;
  },

  async updateEvent(id, payload) {
    const { data } = await api.patch(`/events/${id}`, payload);
    return data;
  },

  async deleteEvent(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
};
