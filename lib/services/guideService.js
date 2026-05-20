import api from '../api';

const guideService = {
  searchGuides: async (params = {}, config = {}) => {
    // Convert object to query string implicitly natively if passed correctly
    const response = await api.get('/guides', { params, ...config });
    return response.data;
  },

  getGuide: async (id, config = {}) => {
    const response = await api.get(`/guides/${id}`, config);
    return response.data;
  },

  registerAsGuide: async (applicationData, config = {}) => {
    const response = await api.post('/guides/register', applicationData, config);
    return response.data;
  },

  updateGuideProfile: async (id, profileData, config = {}) => {
    const response = await api.patch(`/guides/${id}`, profileData, config);
    return response.data;
  },
  
  getGuideAvailability: async (id, params = {}, config = {}) => {
    const response = await api.get(`/guides/${id}/availability`, { params, ...config });
    return response.data;
  }
};

export default guideService;
