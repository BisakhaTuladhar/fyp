import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  getProfileByUserId,
  followUser,
  unfollowUser
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/me')
  .get(protect, getMyProfile)
  .put(protect, updateMyProfile);

router.route('/:userId')
  .get(getProfileByUserId);

router.post('/:userId/follow', protect, followUser);
router.post('/:userId/unfollow', protect, unfollowUser);

export default router;
