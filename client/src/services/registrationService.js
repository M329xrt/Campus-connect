import api from './api';

export const registrationService = {
  async registerForEvent(eventId) {
    const { data } = await api.post(`/events/${eventId}/register`);
    return data;
  },

  async cancelRegistration(eventId) {
    const { data } = await api.delete(`/events/${eventId}/register`);
    return data;
  },

  async getMyRegistrations() {
    const { data } = await api.get('/registrations/my');
    return data;
  },

  async getEventRegistrations(eventId) {
    const { data } = await api.get(`/events/${eventId}/registrations`);
    return data;
  },
};
