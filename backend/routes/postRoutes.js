import express from 'express';
import {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost,
  toggleLike,
  getFeed
} from '../controllers/postController.js';
import { protect, optionalProtect } from '../middleware/auth.js';

import commentRoutes from './commentRoutes.js';

const router = express.Router();

// Re-route into other resource routers
router.use('/:postId/comments', commentRoutes);

// Custom feed route needs to go before /:id so it doesn't get treated as an ID
router.route('/feed')
  .get(protect, getFeed);

router.route('/')
  .post(protect, createPost)
  .get(optionalProtect, getPosts);

router.route('/:id')
  .get(getPost)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.route('/:id/like')
  .post(protect, toggleLike);

export default router;
