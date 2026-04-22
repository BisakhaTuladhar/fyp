import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBooking,
  confirmBooking,
  startBooking,
  completeBooking,
  cancelBooking,
  simulatePayment
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleAuth.js';

const router = express.Router();

router.use(protect); // All booking routes require authentication

router.route('/')
  .post(createBooking)
  .get(getMyBookings);

router.route('/:id')
  .get(getBooking);

// Guide actions
router.patch('/:id/confirm', confirmBooking); // Inside controller verified as Guide
router.patch('/:id/complete', completeBooking);

// Mutual actions
router.patch('/:id/start', startBooking);
router.patch('/:id/cancel', cancelBooking);

// Payment hook wrapper (simulated for logged in user temporarily)
router.post('/:id/payment', simulatePayment);

export default router;
