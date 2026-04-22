/**
 * Seed Script: Inject Test Conversations & Messages
 * Run: node seed/seedConversations.js
 * 
 * This seeds a realistic conversation between the first guide and first traveler
 * in the database, so you can immediately test the real-time messaging UI.
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const log = (msg, type = 'info') => {
  const colors = {
    info: '\x1b[36m', success: '\x1b[32m', warn: '\x1b[33m',
    error: '\x1b[31m', reset: '\x1b[0m'
  };
  console.log(`${colors[type]}[CONV-SEED] ${msg}${colors.reset}`);
};

const seedConversations = async () => {
  try {
    log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    log('Connected!', 'success');

    // Find a guide and a traveler to pair up
    const guide = await User.findOne({ role: 'guide' });
    const traveler = await User.findOne({ role: 'traveler' });

    if (!guide || !traveler) {
      log('Could not find a guide or traveler. Run the main seed first: npm run seed', 'error');
      process.exit(1);
    }

    log(`Pairing: Guide "${guide.name}" ↔ Traveler "${traveler.name}"`);

    // Remove any existing conversation between these two to avoid duplicates
    await Conversation.deleteMany({
      participants: { $all: [guide._id, traveler._id] }
    });

    // Create the conversation
    const conversation = await Conversation.create({
      participants: [guide._id, traveler._id],
      unreadCount: {
        [guide._id.toString()]: 1,
        [traveler._id.toString()]: 0
      }
    });

    log(`Conversation created: ${conversation._id}`, 'success');

    // Seed realistic back-and-forth messages
    const scripts = [
      { sender: traveler._id, content: `Hi ${guide.name}! I came across your profile and I'm really interested in experiencing Nepali culture. Are you available next week?` },
      { sender: guide._id, content: `Hello! Great to hear from you! Yes, I have availability on Tuesday and Thursday next week. What kind of cultural experiences are you looking for?` },
      { sender: traveler._id, content: `Amazing! I'm particularly interested in authentic local cuisine and maybe a heritage walk around Patan Durbar Square. Is that something you offer?` },
      { sender: guide._id, content: `Absolutely! That's actually my specialty. We can start with a morning heritage walk and end with a cooking session at a local home kitchen. It's a full immersive day — around 6 hours. My rate would be $35/hour.` },
      { sender: traveler._id, content: `That sounds incredible! I'll book Thursday then. Should I do it through the platform or directly?` },
      { sender: guide._id, content: `Please use the platform — it protects both of us and makes coordination easier. Once you book, we can finalize all the details here in chat. Looking forward to it! 🙏` },
    ];

    const createdMessages = [];
    for (let i = 0; i < scripts.length; i++) {
      const s = scripts[i];
      const msg = await Message.create({
        conversationId: conversation._id,
        sender: s.sender,
        content: s.content,
        isRead: i < scripts.length - 1, // Last message from guide is unread
        createdAt: new Date(Date.now() - (scripts.length - i) * 5 * 60 * 1000) // 5min apart
      });
      createdMessages.push(msg);
    }

    // Update conversation with last message reference
    conversation.lastMessage = createdMessages[createdMessages.length - 1]._id;
    await conversation.save();

    log(`✓ ${createdMessages.length} messages seeded`, 'success');
    log('', 'info');
    log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');
    log('TEST CREDENTIALS TO SEE THE CONVERSATION:', 'warn');
    log(`  Guide    → Email: ${guide.email}`, 'warn');
    log(`  Traveler → Email: ${traveler.email}`, 'warn');
    log('  Password (for both): password123', 'warn');
    log('  Navigate to: http://localhost:3000/messages', 'warn');
    log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    log(`Error: ${err.message}`, 'error');
    console.error(err);
    process.exit(1);
  }
};

seedConversations();
