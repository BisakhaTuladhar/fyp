import api from '../api';

const uploadService = {
  uploadImage: async (file, config = {}) => {
    const formData = new FormData();
    formData.append('image', file);
    
    // Merge potential custom headers (like multipart overrides if necessary)
    const customConfig = {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(config.headers || {})
      }
    };
    
    const response = await api.post('/upload/image', formData, customConfig);
    return response.data;
  },

  uploadImages: async (files, config = {}) => {
    const formData = new FormData();
    // Assuming backend takes an array of fields under 'images'
    Array.from(files).forEach(file => {
      formData.append('images', file); 
    });

    const customConfig = {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(config.headers || {})
      }
    };
    
    const response = await api.post('/upload/images', formData, customConfig);
    return response.data;
  },

  uploadVideo: async (file, config = {}) => {
    const formData = new FormData();
    formData.append('video', file);
    
    const customConfig = {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(config.headers || {})
      }
    };
    
    const response = await api.post('/upload/video', formData, customConfig);
    return response.data;
  },

  deleteUpload: async (publicId, config = {}) => {
    const response = await api.delete('/upload', { data: { publicId }, ...config });
    return response.data;
  }
};

export default uploadService;
