import express from 'express';
import {
  getUsers,
  getUserDetails,
  updateUserStatus,
  deleteUser,
  createUser,
  updateUser,
  getPendingGuides,
  getGuideDocuments,
  verifyGuide,
  rejectGuide,
  getPendingContent,
  approveContent,
  rejectContent,
  getReportedContent,
  getActiveAlerts,
  acknowledgeAlert,
  getAllAlerts,
  getDashboardOverview,
  getBookingAnalytics,
  getUserAnalytics,
  getContentAnalytics,
  getBookings,
  getAdminBookingDetails,
  updateBookingByAdmin,
  deleteBookingByAdmin,
  createBookingByAdmin
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// ALL admin routes require authentication and 'admin' role
router.use(protect);
router.use(authorize('admin')); // Fallback standard authorization

// User Management
router.route('/users')
  .get(getUsers)
  .post(createUser);

router.route('/users/:id')
  .get(getUserDetails)
  .patch(updateUser)
  .delete(deleteUser);

router.route('/users/:id/status')
  .patch(updateUserStatus);

// Guide Verification
router.route('/guides/pending')
  .get(getPendingGuides);
router.route('/guides/:id/documents')
  .get(getGuideDocuments);
router.route('/guides/:id/verify')
  .patch(verifyGuide);
router.route('/guides/:id/reject')
  .patch(rejectGuide);

// Content Moderation
router.route('/content/pending')
  .get(getPendingContent);
router.route('/content/reported')
  .get(getReportedContent);
router.route('/content/:id/approve')
  .patch(approveContent);
router.route('/content/:id/reject')
  .patch(rejectContent);

// Booking Management
router.route('/bookings')
  .get(getBookings)
  .post(createBookingByAdmin);

router.route('/bookings/:id')
  .get(getAdminBookingDetails)
  .patch(updateBookingByAdmin)
  .delete(deleteBookingByAdmin);

// Safety Management
router.route('/safety/active-alerts')
  .get(getActiveAlerts);
router.route('/safety/alerts')
  .get(getAllAlerts);
router.route('/safety/alerts/:id/acknowledge')
  .patch(acknowledgeAlert);

// Analytics
router.route('/analytics/overview')
  .get(getDashboardOverview);
router.route('/analytics/bookings')
  .get(getBookingAnalytics);
router.route('/analytics/users')
  .get(getUserAnalytics);
router.route('/analytics/content')
  .get(getContentAnalytics);

export default router;
