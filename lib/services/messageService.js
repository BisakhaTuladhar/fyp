import api from '../api';

const messageService = {
  getConversations: async (params = {}, config = {}) => {
    const response = await api.get('/messages/conversations', { params, ...config });
    return response.data;
  },

  getMessages: async (conversationId, params = {}, config = {}) => {
    const response = await api.get(`/messages/conversations/${conversationId}`, { params, ...config });
    return response.data;
  },

  sendMessage: async (conversationId, messageData, config = {}) => {
    // messageData expects { content, mediaType, mediaUrl }
    const response = await api.post(`/messages/conversations/${conversationId}`, messageData, config);
    return response.data;
  },

  createConversation: async (recipientId, config = {}) => {
    // Expects { recipientId }
    const response = await api.post('/messages/conversations', { recipientId }, config);
    return response.data;
  },
  
  markAsRead: async (messageId, config = {}) => {
    const response = await api.patch(`/messages/${messageId}/read`, {}, config);
    return response.data;
  }
};

export default messageService;
