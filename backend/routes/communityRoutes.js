import express from 'express';
import {
  getGroups,
  createGroup,
  joinGroup,
  getChallenges,
  joinChallenge,
  submitChallengeProof
} from '../controllers/communityController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/groups', getGroups);
router.get('/challenges', getChallenges);

// Protected routes
router.use(protect);

router.post('/groups', createGroup);
router.post('/groups/:id/join', joinGroup);

router.post('/challenges/:id/join', joinChallenge);
router.post('/challenges/:id/submit', submitChallengeProof);

export default router;
