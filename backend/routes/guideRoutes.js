import express from 'express';
import {
  registerAsGuide,
  updateMyGuideProfile,
  getMyGuideProfile,
  getGuideById,
  searchGuides
} from '../controllers/guideController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleAuth.js';

const router = express.Router();

// Register is open to 'traveler' to apply/become a guide. We use protect.
router.route('/register')
  .post(protect, registerAsGuide);

// Profile paths
router.route('/me')
  .get(protect, getMyGuideProfile) // Any role can view their guide profile if they have one
  .put(protect, authorize('guide', 'admin'), updateMyGuideProfile); // Only officially guides/admins

// Public/Protect search and specific guides
router.route('/')
  .get(protect, searchGuides); // Require auth to search as per Prompt 2 requirements

router.route('/:id')
  .get(protect, getGuideById);

export default router;
