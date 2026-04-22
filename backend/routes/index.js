import express from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import guideRoutes from './guideRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import postRoutes from './postRoutes.js';
import commentRoutes from './commentRoutes.js';
import eventRoutes from './eventRoutes.js';
import messageRoutes from './messageRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';
import safetyRoutes from './safetyRoutes.js';
import adminRoutes from './adminRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import storyRoutes from './storyRoutes.js';
import advisoryRoutes from './advisoryRoutes.js';
import communityRoutes from './communityRoutes.js';
import travelGroupRoutes from './travelGroupRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = express.Router();

// Mount routers
router.use('/auth', authRoutes);
router.use('/profiles', profileRoutes);
router.use('/guides', guideRoutes);
router.use('/bookings', bookingRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/events', eventRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/safety', safetyRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);
router.use('/payments', paymentRoutes);
router.use('/stories', storyRoutes);
router.use('/advisories', advisoryRoutes);
router.use('/community', communityRoutes);
router.use('/travel-groups', travelGroupRoutes);

export default router;
