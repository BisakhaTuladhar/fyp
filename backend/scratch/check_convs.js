import mongoose from 'mongoose';
import dotenv from 'dotenv';
import '../models/Conversation.js';
import '../models/User.js';

dotenv.config();

const checkConversations = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const Conversation = mongoose.model('Conversation');
    const userId = '69e3c049846776da6fd39904'; // Aarav Sharma
    
    const count = await Conversation.countDocuments({
      participants: userId
    });
    
    console.log(`Conversations for Aarav Sharma: ${count}`);
    
    const convs = await Conversation.find({ participants: userId })
      .populate('participants', 'name email')
      .lean();
      
    console.log('Conversations:', JSON.stringify(convs, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkConversations();
