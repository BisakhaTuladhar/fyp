import api from '../api';

const bookingService = {
  createBooking: async (bookingData, config = {}) => {
    const response = await api.post('/bookings', bookingData, config);
    return response.data;
  },

  getBookings: async (params = {}, config = {}) => {
    const response = await api.get('/bookings', { params, ...config });
    return response.data;
  },

  getBooking: async (id, config = {}) => {
    const response = await api.get(`/bookings/${id}`, config);
    return response.data;
  },

  confirmBooking: async (id, config = {}) => {
    const response = await api.patch(`/bookings/${id}/confirm`, {}, config);
    return response.data;
  },

  cancelBooking: async (id, reason, config = {}) => {
    const response = await api.patch(`/bookings/${id}/cancel`, { reason }, config);
    return response.data;
  },

  completeBooking: async (id, config = {}) => {
    const response = await api.patch(`/bookings/${id}/complete`, {}, config);
    return response.data;
  }
};

export default bookingService;
