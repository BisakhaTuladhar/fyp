import api from '../api';

const paymentService = {
  verifyKhalti: async (token, amount, bookingId) => {
    const response = await api.post('/payments/khalti/verify', {
      token,
      amount,
      bookingId
    });
    return response.data;
  }
};

export default paymentService;
