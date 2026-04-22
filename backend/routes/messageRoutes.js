import express from 'express';
import {
  createOrGetConversation,
  getMyConversations,
  getMessages,
  sendMessage,
  markMessageRead,
  translateMessage
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/conversations')
  .post(createOrGetConversation)
  .get(getMyConversations);

router.route('/conversations/:id')
  .get(getMessages)
  .post(sendMessage); // Send new message inside conversation

router.route('/:id/read')
  .patch(markMessageRead);

router.post('/translate', translateMessage);

export default router;
