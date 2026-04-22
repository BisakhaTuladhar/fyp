import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

dotenv.config();

const seedNotifications = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const aaravId = '69e3c049846776da6fd39904';
    const rajuId = '69e3c049846776da6fd39909';
    
    // Clear existing notifications for Aarav to have a clean test
    await Notification.deleteMany({ recipient: aaravId });
    
    const testNotifications = [
      {
        recipient: aaravId,
        sender: rajuId,
        type: 'booking',
        message: 'Raju Thapa has confirmed your booking for the Kathmandu Heritage Walk!',
        link: '/bookings',
        isRead: false,
        createdAt: new Date(Date.now() - 3600000) // 1 hour ago
      },
      {
        recipient: aaravId,
        sender: rajuId,
        type: 'message',
        message: 'New message from Raju: "Looking forward to our tour tomorrow!"',
        link: '/messages',
        isRead: false,
        createdAt: new Date(Date.now() - 7200000) // 2 hours ago
      },
      {
        recipient: aaravId,
        sender: rajuId,
        type: 'follow',
        message: 'Raju Thapa is now following you.',
        link: `/profile/${rajuId}`,
        isRead: true,
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      }
    ];
    
    await Notification.insertMany(testNotifications);
    console.log('Successfully seeded 3 test notifications for Aarav Sharma.');
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedNotifications();
