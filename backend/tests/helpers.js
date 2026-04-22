import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import GuideProfile from '../models/GuideProfile.js';
import Booking from '../models/Booking.js';

let mongoServer;

export const setupDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
};

export const teardownDB = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
};

export const clearDB = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

// Create a test user and return user + token
export const createTestUser = async (overrides = {}) => {
  const salt = await bcrypt.genSalt(10);
  const userData = {
    name: 'Test User',
    username: `testuser_${Date.now()}`,
    email: `testuser_${Date.now()}@test.com`,
    password: await bcrypt.hash('Test@123', salt),
    role: 'traveler',
    ...overrides
  };

  const user = await User.create(userData);
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'testsecretkey123', { expiresIn: '1h' });
  
  return { user, token };
};

export const createTestGuide = async () => {
  const { user, token } = await createTestUser({ role: 'guide', name: 'Test Guide', email: `guide_${Date.now()}@test.com` });
  
  const guideProfile = await GuideProfile.create({
    userId: user._id,
    bio: 'Experienced local guide for testing',
    expertise: ['history', 'food', 'culture'],
    languages: [
      { language: 'English', proficiency: 'native' },
      { language: 'Nepali', proficiency: 'fluent' }
    ],
    location: {
      city: 'Kathmandu',
      country: 'Nepal',
      coordinates: { type: 'Point', coordinates: [85.324, 27.717] }
    },
    pricing: { hourlyRate: 25, currency: 'USD', minimumHours: 2 },
    availability: [
      { dayOfWeek: 1, startTime: '08:00', endTime: '17:00' },
      { dayOfWeek: 3, startTime: '09:00', endTime: '16:00' }
    ],
    verificationStatus: 'verified',
    isActive: true,
    averageRating: 4.5,
    totalReviews: 20,
    totalBookings: 35
  });

  return { user, token, guideProfile };
};

export const createTestBooking = async (travelerId, guideId, guideProfileId, overrides = {}) => {
  return Booking.create({
    travelerId,
    guideId,
    guideProfileId,
    date: new Date(Date.now() + 86400000),
    startTime: '10:00',
    endTime: '12:00',
    duration: 2,
    totalPrice: 50,
    currency: 'USD',
    status: 'confirmed',
    paymentStatus: 'unpaid',
    meetingPoint: { address: 'Durbar Square, Kathmandu' },
    ...overrides
  });
};

export const createTestAdmin = async () => {
  return createTestUser({ role: 'admin', name: 'Test Admin', email: `admin_${Date.now()}@test.com` });
};
