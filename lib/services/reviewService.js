import api from '../api';

const reviewService = {
  createReview: async (reviewData, config = {}) => {
    // Review data expects { targetId, targetModel ('User'|'Booking'), rating, comment }
    const response = await api.post('/reviews', reviewData, config);
    return response.data;
  },

  getGuideReviews: async (guideId, params = {}, config = {}) => {
    const response = await api.get(`/users/${guideId}/reviews`, { params, ...config });
    return response.data;
  },

  getBookingReviews: async (bookingId, params = {}, config = {}) => {
    const response = await api.get(`/bookings/${bookingId}/reviews`, { params, ...config });
    return response.data;
  }
};

export default reviewService;
