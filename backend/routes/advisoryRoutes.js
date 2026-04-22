import express from 'express';
import {
  getAdvisories,
  getAdvisoryByCountry,
  createOrUpdateAdvisory,
  deleteAdvisory
} from '../controllers/advisoryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router
  .route('/')
  .get(getAdvisories)
  .post(protect, authorize('admin'), createOrUpdateAdvisory);

router
  .route('/:country')
  .get(getAdvisoryByCountry);

router
  .route('/id/:id')
  .delete(protect, authorize('admin'), deleteAdvisory);

export default router;
