import express from 'express';
import { verifyKhalti, verifyEsewa } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Khalti verification is usually called via AJAX from frontend
router.post('/khalti/verify', protect, verifyKhalti);

// eSewa verification is usually a redirect callback
// Note: Some integrations might not require 'protect' if it's a direct redirect from eSewa,
// but for matching 'oid' to logged in user we might need it, OR we check oid in controller.
router.get('/esewa/verify', verifyEsewa);

export default router;
