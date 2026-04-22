import express from 'express';
import {
  getStories,
  getStory,
  createStory,
  updateStory,
  deleteStory
} from '../controllers/storyController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router
  .route('/')
  .get(getStories)
  .post(protect, createStory);

router
  .route('/:id')
  .get(getStory)
  .put(protect, updateStory)
  .delete(protect, deleteStory);

export default router;
