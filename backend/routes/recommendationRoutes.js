import express from 'express';
import {
  getRecommendedGuides,
  getRecommendedPosts,
  getSimilarGuides,
  trackInteraction,
  updatePreferences
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/guides')
  .get(protect, getRecommendedGuides);

router.route('/posts')
  .get(protect, getRecommendedPosts);

router.route('/guides/:id/similar')
  .get(getSimilarGuides);

router.route('/track')
  .post(protect, trackInteraction);

router.route('/preferences')
  .put(protect, updatePreferences);

export default router;
