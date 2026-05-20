import api from '../api';

const safetyService = {
  getContacts: async (config = {}) => {
    const response = await api.get('/safety/contacts', config);
    return response.data;
  },

  addContact: async (contactData, config = {}) => {
    const response = await api.post('/safety/contacts', contactData, config);
    return response.data;
  },

  updateContact: async (id, contactData, config = {}) => {
    const response = await api.patch(`/safety/contacts/${id}`, contactData, config);
    return response.data;
  },

  deleteContact: async (id, config = {}) => {
    const response = await api.delete(`/safety/contacts/${id}`, config);
    return response.data;
  },

  triggerSOS: async (location, config = {}) => {
    const response = await api.post('/safety/sos', location, config);
    return response.data;
  },

  shareLocation: async (locationData, config = {}) => {
    // Expected structure { trackingId?, coordinates: [lng, lat], status: 'active' }
    const response = await api.post('/safety/location/share', locationData, config);
    return response.data;
  },

  getAdvisories: async (country, config = {}) => {
    const response = await api.get('/safety/advisories', { params: { country }, ...config });
    return response.data;
  }
};

export default safetyService;
