import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import AppError from '../utils/AppError.js';
import { getIo } from '../config/socket.js';

// @desc    Create or get existing conversation between two users
// @route   POST /api/messages/conversations
// @access  Private
export const createOrGetConversation = async (req, res, next) => {
  try {
    const { recipientId } = req.body;

    if (!recipientId) {
      return next(new AppError('Please provide a recipient ID', 400));
    }

    if (recipientId === req.user.id) {
      return next(new AppError('You cannot create a conversation with yourself', 400));
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user.id, recipientId] }
    }).populate('participants', 'name avatar');

    if (!conversation) {
      // Create new
      conversation = await Conversation.create({
        participants: [req.user.id, recipientId],
        unreadCount: {
          [req.user.id]: 0,
          [recipientId]: 0
        }
      });
      await conversation.populate('participants', 'name avatar');
    }

    res.status(200).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all conversations for current user
// @route   GET /api/messages/conversations
// @access  Private
export const getMyConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id
    })
      .populate('participants', 'name avatar')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages in a conversation
// @route   GET /api/messages/conversations/:id
// @access  Private
export const getMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    // Check participation
    if (!conversation.participants.includes(req.user.id)) {
      return next(new AppError('Not authorized to access this conversation', 401));
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const startIndex = (page - 1) * limit;

    const messages = await Message.find({ conversationId: req.params.id })
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit)
      .populate('sender', 'name avatar');

    const total = await Message.countDocuments({ conversationId: req.params.id });

    // Reset unread count for the user
    conversation.unreadCount.set(req.user.id.toString(), 0);
    await conversation.save();

    res.status(200).json({
      success: true,
      count: messages.length,
      total,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      },
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message
// @route   POST /api/messages/conversations/:id
// @access  Private
// Emits via Socket.io
export const sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    const conversationId = req.params.id;

    if (!content) {
      return next(new AppError('Message content cannot be empty', 400));
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return next(new AppError('Conversation not found', 404));
    }

    if (!conversation.participants.includes(req.user.id)) {
      return next(new AppError('Not authorized to send messages to this conversation', 401));
    }

    // Determine recipient
    const recipientId = conversation.participants.find(p => p.toString() !== req.user.id).toString();

    const message = await Message.create({
      conversationId,
      sender: req.user.id,
      content
    });

    await message.populate('sender', 'name avatar');

    // Update conversation last message and unread count
    conversation.lastMessage = message._id;
    let currentUnread = conversation.unreadCount.get(recipientId) || 0;
    conversation.unreadCount.set(recipientId, currentUnread + 1);
    await conversation.save();

    // Emit via Socket.io to the recipient's room
    const io = getIo();
    if(io) {
      io.to(recipientId).emit('message_received', message);
    }

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark message as read
// @route   PATCH /api/messages/:id/read
// @access  Private
export const markMessageRead = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return next(new AppError('Message not found', 404));
    }

    const conversation = await Conversation.findById(message.conversationId);
    if (!conversation.participants.includes(req.user.id)) {
      return next(new AppError('Not authorized', 401));
    }

    // Only non-sender can mark as read
    if (message.sender.toString() === req.user.id) {
      return res.status(200).json({ success: true, data: message });
    }

    message.isRead = true;
    await message.save();

    // Decrease unread count
    let currentUnread = conversation.unreadCount.get(req.user.id.toString()) || 0;
    if (currentUnread > 0) {
      conversation.unreadCount.set(req.user.id.toString(), currentUnread - 1);
      await conversation.save();
    }

    // Optionally notify the sender over sockets the message was read
    const io = getIo();
    if (io) {
      io.to(message.sender.toString()).emit('read_receipt', { messageId: message._id, conversationId: conversation._id });
    }

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Translate a message or any text
// @route   POST /api/messages/translate
// @access  Private
export const translateMessage = async (req, res, next) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
      return next(new AppError('Please provide text and targetLanguage', 400));
    }

    const { translateText } = await import('../services/translationService.js');
    const translatedText = await translateText(text, targetLanguage);

    res.status(200).json({
      success: true,
      data: {
        originalText: text,
        translatedText,
        targetLanguage
      }
    });
  } catch (error) {
    next(error);
  }
};
