import express from 'express';
import {
  getTravelGroups,
  createTravelGroup,
  joinTravelGroup,
  leaveTravelGroup,
  addMemberToGroup
} from '../controllers/travelGroupController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getTravelGroups);

router.use(protect);

router.post('/', createTravelGroup);
router.post('/:id/join', joinTravelGroup);
router.post('/:id/leave', leaveTravelGroup);
router.post('/:id/add-member', addMemberToGroup);

export default router;
