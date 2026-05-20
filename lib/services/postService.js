import api from '../api';

const postService = {
  getPosts: async (params = {}, config = {}) => {
    const response = await api.get('/posts', { params, ...config });
    return response.data;
  },

  getPost: async (id, config = {}) => {
    const response = await api.get(`/posts/${id}`, config);
    return response.data;
  },

  createPost: async (postData, config = {}) => {
    const response = await api.post('/posts', postData, config);
    return response.data;
  },

  updatePost: async (id, postData, config = {}) => {
    const response = await api.patch(`/posts/${id}`, postData, config);
    return response.data;
  },

  deletePost: async (id, config = {}) => {
    const response = await api.delete(`/posts/${id}`, config);
    return response.data;
  },

  likePost: async (id, config = {}) => {
    const response = await api.post(`/posts/${id}/like`, {}, config);
    return response.data;
  }
};

export default postService;
