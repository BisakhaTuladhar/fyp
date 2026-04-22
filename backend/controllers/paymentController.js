import axios from 'axios';
import Booking from '../models/Booking.js';
import AppError from '../utils/AppError.js';

/**
 * @desc    Verify Khalti Payment
 * @route   POST /api/payments/khalti/verify
 * @access  Private
 */
export const verifyKhalti = async (req, res, next) => {
  try {
    const { token, amount, bookingId } = req.body;

    if (!token || !amount || !bookingId) {
      return next(new AppError('Token, amount and bookingId are required', 400));
    }

    const config = {
      headers: {
        Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`
      }
    };

    const response = await axios.post(
      process.env.KHALTI_VERIFY_URL,
      { token, amount },
      config
    );

    if (response.data && response.data.idx) {
      // Payment successful on Khalti's end
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        return next(new AppError('Booking not found', 404));
      }

      booking.paymentStatus = 'paid';
      booking.paymentId = response.data.idx;
      await booking.save();

      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        data: response.data
      });
    } else {
      return next(new AppError('Khalti verification failed', 400));
    }
  } catch (error) {
    console.error('Khalti Error:', error.response?.data || error.message);
    return next(new AppError(error.response?.data?.detail || 'Khalti verification failed', 400));
  }
};

/**
 * @desc    Verify eSewa Payment
 * @route   GET /api/payments/esewa/verify
 * @access  Private
 */
export const verifyEsewa = async (req, res, next) => {
  try {
    const { oid, amt, refId } = req.query;

    if (!oid || !amt || !refId) {
      return next(new AppError('Missing parameters for eSewa verification', 400));
    }

    // Prepare data for eSewa verification
    const formData = new URLSearchParams();
    formData.append('amt', amt);
    formData.append('rid', refId);
    formData.append('pid', oid);
    formData.append('scd', process.env.ESEWA_MERCHANT_CODE);

    const response = await axios.post(process.env.ESEWA_VERIFY_URL, formData);

    if (response.data.includes('<response_code>Success</response_code>')) {
      // eSewa returns XML-like string in UAT
      const booking = await Booking.findById(oid);
      if (!booking) {
        return next(new AppError('Booking not found', 404));
      }

      booking.paymentStatus = 'paid';
      booking.paymentId = refId;
      await booking.save();

      // Redirect user back to dashboard with success message
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/payments?status=success&bookingId=${oid}`);
    } else {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/payments?status=failed`);
    }
  } catch (error) {
    console.error('eSewa Error:', error.message);
    return next(new AppError('eSewa verification failed', 500));
  }
};
