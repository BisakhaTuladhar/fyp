import express from 'express';
import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  registerForEvent,
  cancelEventRegistration,
  cancelEvent
} from '../controllers/eventController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, createEvent)
  .get(getEvents);

router.route('/:id')
  .get(getEvent)
  .put(protect, updateEvent)
  .delete(protect, cancelEvent);

router.route('/:id/register')
  .patch(protect, registerForEvent);

router.route('/:id/cancel-registration')
  .patch(protect, cancelEventRegistration);

export default router;
