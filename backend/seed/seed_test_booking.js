import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Models
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import GuideProfile from '../models/GuideProfile.js';

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config({ path: join(__dirname, '..', '.env') });

const seedTestBooking = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);

    // 1. Find Rohan Bhusal (Traveler)
    const rohan = await User.findOne({ name: 'Rohan Bhusal' });
    if (!rohan) {
      console.error('Rohan Bhusal user not found!');
      process.exit(1);
    }

    // 2. Find any Guide
    const guide = await User.findOne({ role: 'guide', _id: { $ne: rohan._id } });
    if (!guide) {
      console.error('No guides found in database!');
      process.exit(1);
    }

    // 3. Find Guide Profile
    const guideProfile = await GuideProfile.findOne({ userId: guide._id });
    if (!guideProfile) {
       console.error('Guide profile not found!');
       process.exit(1);
    }

    // 4. Create Unpaid Booking
    const testBooking = {
      travelerId: rohan._id,
      guideId: guide._id,
      guideProfileId: guideProfile._id,
      date: new Date(Date.now() + 86400000), // Tomorrow
      startTime: '10:00',
      endTime: '12:00',
      duration: 2,
      totalPrice: 45.0,
      currency: 'NRP',
      status: 'confirmed',
      paymentStatus: 'unpaid',
      meetingPoint: {
        address: 'Patan Durbar Square',
        coordinates: [85.324, 27.671]
      }
    };

    console.log(`Creating test booking for ${rohan.name} with guide ${guide.name}...`);
    await Booking.create(testBooking);
    console.log('Test booking created successfully!');

  } catch (error) {
    console.error('Error seeding test booking:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedTestBooking();
