import api from '../api';

const commentService = {
  getComments: async (postId, params = {}, config = {}) => {
    const response = await api.get(`/posts/${postId}/comments`, { params, ...config });
    return response.data;
  },

  createComment: async (postId, content, config = {}) => {
    const response = await api.post(`/posts/${postId}/comments`, { content }, config);
    return response.data;
  },

  deleteComment: async (postId, commentId, config = {}) => {
    const response = await api.delete(`/posts/${postId}/comments/${commentId}`, config);
    return response.data;
  },

  likeComment: async (commentId, config = {}) => {
    const response = await api.post(`/comments/${commentId}/like`, {}, config);
    return response.data;
  }
};

export default commentService;
