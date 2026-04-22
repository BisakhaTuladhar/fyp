import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const testPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email: 'traveler1@test.com' }).select('+password');
    
    if (!user) {
      console.log('User not found');
      return;
    }

    const isMatch = await bcrypt.compare('Test@123', user.password);
    console.log('Password "Test@123" matches hash?', isMatch);
    console.log('Hash in DB:', user.password);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

testPassword();
