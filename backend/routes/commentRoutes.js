import express from 'express';
import {
  addComment,
  getComments,
  deleteComment,
  toggleCommentLike
} from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

// mergeParams: true allows access to the postId parameter from postRoutes.js
const router = express.Router({ mergeParams: true });

router.route('/')
  .post(protect, addComment)
  .get(getComments);

router.route('/:id')
  .delete(protect, deleteComment);

router.route('/:id/like')
  .post(protect, toggleCommentLike);

export default router;
