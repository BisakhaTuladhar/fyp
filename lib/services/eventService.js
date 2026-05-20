import api from '../api';

const eventService = {
  getEvents: async (params = {}, config = {}) => {
    const response = await api.get('/events', { params, ...config });
    return response.data;
  },

  getEvent: async (id, config = {}) => {
    const response = await api.get(`/events/${id}`, config);
    return response.data;
  },

  createEvent: async (eventData, config = {}) => {
    const response = await api.post('/events', eventData, config);
    return response.data;
  },

  registerForEvent: async (id, config = {}) => {
    const response = await api.post(`/events/${id}/register`, {}, config);
    return response.data;
  },

  cancelRegistration: async (id, config = {}) => {
    const response = await api.post(`/events/${id}/cancel`, {}, config);
    return response.data;
  }
};

export default eventService;
