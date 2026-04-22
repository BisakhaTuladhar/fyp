import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const checkDB = async () => {
  try {
    console.log('Connecting to:', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email: 'traveler1@test.com' });
    if (user) {
      console.log('User found:', user.email);
      console.log('Role:', user.role);
    } else {
      console.log('User traveler1@test.com NOT found in database');
    }

    const allUsers = await User.find({}, 'email name');
    console.log('All Users in DB:', allUsers.map(u => u.email));

  } catch (err) {
    console.error('Connection error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

checkDB();
