import api from '../api';

const recommendationService = {
  getGuideRecs: async (params = {}, config = {}) => {
    const response = await api.get('/recommendations/guides', { params, ...config });
    return response.data;
  },

  getPostRecs: async (params = {}, config = {}) => {
    const response = await api.get('/recommendations/posts', { params, ...config });
    return response.data;
  },

  trackInteraction: async (interactionData, config = {}) => {
    // e.g. { itemType: 'guide', itemId: '123', interactionType: 'view', duration: 120 }
    const response = await api.post('/recommendations/track', interactionData, config);
    return response.data;
  },

  updatePreferences: async (preferencesData, config = {}) => {
    const response = await api.patch('/recommendations/preferences', preferencesData, config);
    return response.data;
  },
  
  getPreferences: async (config = {}) => {
    const response = await api.get('/recommendations/preferences', config);
    return response.data;
  }
};

export default recommendationService;
