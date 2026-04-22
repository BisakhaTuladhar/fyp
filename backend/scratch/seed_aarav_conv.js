import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

dotenv.config();

const seedAaravConversation = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const travelerId = '69e3c049846776da6fd39904'; // Aarav Sharma
    const guideId = '69e3c049846776da6fd39909';    // Raju Thapa

    const traveler = await User.findById(travelerId);
    const guide = await User.findById(guideId);

    if (!traveler || !guide) {
      console.error('Missing users. Check IDs.');
      process.exit(1);
    }

    console.log(`Pairing: ${traveler.name} ↔ ${guide.name}`);

    // Delete existing to avoid confusion
    await Conversation.deleteMany({
      participants: { $all: [travelerId, guideId] }
    });

    const conversation = await Conversation.create({
      participants: [travelerId, guideId],
      unreadCount: {
        [travelerId]: 0,
        [guideId]: 1
      }
    });

    const messages = [
      { sender: travelerId, content: 'Namaste Raju! I am planning a visit to Kathmandu next week and I would love to experience the local street food scene. Are you available to guide me?' },
      { sender: guideId, content: 'Namaste Aarav! It would be my pleasure. Kathmandu has some amazing hidden gems for foodies. I am available on Wednesday and Friday. Which day works better for you?' },
      { sender: travelerId, content: 'Friday sounds perfect! I am really looking forward to trying some authentic Newari cuisine.' },
      { sender: guideId, content: "Excellent choice. We can start in the afternoon at Asan market and move towards Basantapur. I'll prepare a list of must-try dishes!" }
    ];

    const createdMessages = [];
    for (let i = 0; i < messages.length; i++) {
       const msg = await Message.create({
         conversationId: conversation._id,
         sender: messages[i].sender,
         content: messages[i].content,
         isRead: i < messages.length - 1,
         createdAt: new Date(Date.now() - (messages.length - i) * 10 * 60 * 1000)
       });
       createdMessages.push(msg);
    }

    conversation.lastMessage = createdMessages[createdMessages.length - 1]._id;
    await conversation.save();

    console.log('Conversation seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedAaravConversation();
