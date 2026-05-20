import api from '../api';

const authService = {
  login: async (credentials, config = {}) => {
    const response = await api.post('/auth/login', credentials, config);
    return response.data;
  },

  register: async (userData, config = {}) => {
    const response = await api.post('/auth/register', userData, config);
    return response.data;
  },

  getMe: async (config = {}) => {
    const response = await api.get('/auth/me', config);
    return response.data;
  },

  logout: async (config = {}) => {
    // Optionally hit a backend invalidation endpoint if refresh tokens exist natively
    const response = await api.post('/auth/logout', {}, config);
    return response.data;
  },

  updateProfile: async (data, config = {}) => {
    const response = await api.put('/profiles/me', data, config);
    return response.data;
  },

  forgotPassword: async (email, config = {}) => {
    const response = await api.post('/auth/forgot-password', { email }, config);
    return response.data;
  },
  
  resetPassword: async (token, password, config = {}) => {
    const response = await api.put(`/auth/reset-password/${token}`, { password }, config);
    return response.data;
  }
};

export default authService;
