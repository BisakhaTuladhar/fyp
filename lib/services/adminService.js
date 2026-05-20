import api from '../api';

const adminService = {
  // Users
  getUsers: async (params = {}, config = {}) => {
    const response = await api.get('/admin/users', { params, ...config });
    return response.data;
  },
  updateUserStatus: async (userId, status, config = {}) => {
    const response = await api.patch(`/admin/users/${userId}/status`, { status }, config);
    return response.data;
  },

  // Guides
  getGuideApplications: async (params = {}, config = {}) => {
    const response = await api.get('/admin/guides/applications', { params, ...config });
    return response.data;
  },
  approveGuide: async (applicationId, config = {}) => {
    const response = await api.patch(`/admin/guides/applications/${applicationId}/approve`, {}, config);
    return response.data;
  },
  rejectGuide: async (applicationId, reason, config = {}) => {
    const response = await api.patch(`/admin/guides/applications/${applicationId}/reject`, { reason }, config);
    return response.data;
  },

  // Content Moderation
  getReportedContent: async (params = {}, config = {}) => {
    const response = await api.get('/admin/content/reported', { params, ...config });
    return response.data;
  },
  approveContent: async (contentId, contentType, config = {}) => {
    const response = await api.patch(`/admin/content/${contentType}/${contentId}/approve`, {}, config);
    return response.data;
  },
  removeContent: async (contentId, contentType, reason, config = {}) => {
    const response = await api.delete(`/admin/content/${contentType}/${contentId}`, { data: { reason }, ...config });
    return response.data;
  },

  // Analytics
  getDashboardStats: async (config = {}) => {
    const response = await api.get('/admin/analytics/overview', config);
    return response.data;
  },
  getChartsData: async (type = 'bookings', params = {}, config = {}) => {
    const response = await api.get(`/admin/analytics/${type}`, { params, ...config });
    return response.data;
  },

  // Safety
  getSafetyAlerts: async (params = {}, config = {}) => {
    const response = await api.get('/admin/safety/alerts', { params, ...config });
    return response.data;
  },
  acknowledgeAlert: async (alertId, config = {}) => {
    const response = await api.patch(`/admin/safety/alerts/${alertId}/acknowledge`, {}, config);
    return response.data;
  },
  resolveAlert: async (alertId, resolutionNote, config = {}) => {
    const response = await api.patch(`/admin/safety/alerts/${alertId}/resolve`, { resolutionNote }, config);
    return response.data;
  }
};

export default adminService;
