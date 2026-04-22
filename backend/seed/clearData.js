import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Models
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import GuideProfile from '../models/GuideProfile.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config({ path: join(__dirname, '..', '.env') });

const log = (msg, type = 'info') => {
  const colors = {
    info: '\x1b[36m',
    success: '\x1b[32m',
    warn: '\x1b[33m',
    error: '\x1b[31m',
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}[CLEAR] ${msg}${colors.reset}`);
};

const clearDatabase = async () => {
  try {
    log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    log('Connected to MongoDB', 'success');

    log('Clearing all collections...');
    await User.deleteMany({});
    log('  ✓ Users cleared');
    await Profile.deleteMany({});
    log('  ✓ Profiles cleared');
    await GuideProfile.deleteMany({});
    log('  ✓ Guide Profiles cleared');
    await Post.deleteMany({});
    log('  ✓ Posts cleared');
    await Comment.deleteMany({});
    log('  ✓ Comments cleared');
    await Event.deleteMany({});
    log('  ✓ Events cleared');
    await Booking.deleteMany({});
    log('  ✓ Bookings cleared');
    await Conversation.deleteMany({});
    log('  ✓ Conversations cleared');
    await Message.deleteMany({});
    log('  ✓ Messages cleared');

    log('All collections cleared successfully!', 'success');
  } catch (error) {
    log(`Clear failed: ${error.message}`, 'error');
    console.error(error);
  } finally {
    await mongoose.disconnect();
    log('Disconnected from MongoDB');
    process.exit(0);
  }
};

clearDatabase();
