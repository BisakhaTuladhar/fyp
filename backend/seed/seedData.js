import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { readFile } from 'fs/promises';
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

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config({ path: join(__dirname, '..', '.env') });

// Helper: read JSON file
const readJSON = async (filename) => {
  const filePath = join(__dirname, 'data', filename);
  const content = await readFile(filePath, 'utf-8');
  return JSON.parse(content);
};

// Helper: log with color
const log = (msg, type = 'info') => {
  const colors = {
    info: '\x1b[36m',    // cyan
    success: '\x1b[32m', // green
    warn: '\x1b[33m',    // yellow
    error: '\x1b[31m',   // red
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}[SEED] ${msg}${colors.reset}`);
};

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    log('Connected to MongoDB', 'success');

    // Clear all collections
    log('Clearing existing data...');
    await User.deleteMany({});
    await Profile.deleteMany({});
    await GuideProfile.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});
    log('All collections cleared', 'success');

    // ── 1. SEED USERS ──────────────────────────────────────────
    log('Seeding users...');
    const usersData = await readJSON('users.json');

    // Hash passwords before insertion (bypassing the pre-save hook)
    const salt = await bcrypt.genSalt(10);
    const usersToInsert = await Promise.all(
      usersData.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, salt)
      }))
    );

    const createdUsers = await User.insertMany(usersToInsert);
    log(`✓ ${createdUsers.length} users seeded`, 'success');

    // Build email→id lookup
    const userMap = {};
    createdUsers.forEach((u) => {
      userMap[u.email] = u._id;
    });

    // ── 2. SEED PROFILES (for all users) ────────────────────────
    log('Seeding user profiles...');
    const profiles = createdUsers.map((u) => ({
      user: u._id,
      bio: `Hi, I'm ${u.name}. Welcome to my TreTies profile!`,
      location: { city: '', country: '' },
      languages: ['English'],
      interests: []
    }));
    const createdProfiles = await Profile.insertMany(profiles);
    log(`✓ ${createdProfiles.length} profiles seeded`, 'success');

    // ── 3. SEED GUIDE PROFILES ──────────────────────────────────
    log('Seeding guide profiles...');
    const guideProfilesData = await readJSON('guideProfiles.json');
    const guideProfilesToInsert = guideProfilesData.map((gp) => {
      const { _userEmail, ...profileData } = gp;
      return {
        ...profileData,
        userId: userMap[_userEmail]
      };
    });
    const createdGuideProfiles = await GuideProfile.insertMany(guideProfilesToInsert);
    log(`✓ ${createdGuideProfiles.length} guide profiles seeded`, 'success');

    // Build guide email → guideProfile id lookup
    const guideProfileMap = {};
    guideProfilesData.forEach((gp, idx) => {
      guideProfileMap[gp._userEmail] = createdGuideProfiles[idx]._id;
    });

    // ── 4. SEED POSTS ───────────────────────────────────────────
    log('Seeding posts...');
    const postsData = await readJSON('posts.json');
    const postsToInsert = postsData.map((post) => {
      const { _authorEmail, _likeCount, ...postData } = post;
      const authorId = userMap[_authorEmail];

      // Assign likes from random users
      const likeUserIds = Object.values(userMap)
        .filter((id) => id.toString() !== authorId.toString())
        .sort(() => Math.random() - 0.5)
        .slice(0, _likeCount || 0);

      return {
        ...postData,
        author: authorId,
        likes: likeUserIds,
        likeCount: likeUserIds.length
      };
    });
    const createdPosts = await Post.insertMany(postsToInsert);
    log(`✓ ${createdPosts.length} posts seeded`, 'success');

    // ── 5. SEED EVENTS ──────────────────────────────────────────
    log('Seeding events...');
    const eventsData = await readJSON('events.json');
    const eventsToInsert = eventsData.map((event) => {
      const { _organizerEmail, ...eventData } = event;
      return {
        ...eventData,
        organizer: userMap[_organizerEmail]
      };
    });
    const createdEvents = await Event.insertMany(eventsToInsert);
    log(`✓ ${createdEvents.length} events seeded`, 'success');

    // ── 6. SEED BOOKINGS ────────────────────────────────────────
    log('Seeding bookings...');
    const bookingsData = await readJSON('bookings.json');
    const bookingsToInsert = bookingsData.map((booking) => {
      const { _travelerEmail, _guideEmail, ...bookingData } = booking;
      const guideUserId = userMap[_guideEmail];
      return {
        ...bookingData,
        travelerId: userMap[_travelerEmail],
        guideId: guideUserId,
        guideProfileId: guideProfileMap[_guideEmail]
      };
    });
    const createdBookings = await Booking.insertMany(bookingsToInsert);
    log(`✓ ${createdBookings.length} bookings seeded`, 'success');

    // ── 7. SEED REVIEWS/COMMENTS ────────────────────────────────
    log('Seeding reviews (comments)...');
    const reviewsData = await readJSON('reviews.json');
    const commentsToInsert = reviewsData.map((review) => {
      const { _authorEmail, _postIndex, ...commentData } = review;
      return {
        ...commentData,
        author: userMap[_authorEmail],
        postId: createdPosts[_postIndex]._id
      };
    });
    const createdComments = await Comment.insertMany(commentsToInsert);

    // Update commentCount on posts
    const commentCountMap = {};
    createdComments.forEach((c) => {
      const postId = c.postId.toString();
      commentCountMap[postId] = (commentCountMap[postId] || 0) + 1;
    });
    for (const [postId, count] of Object.entries(commentCountMap)) {
      await Post.findByIdAndUpdate(postId, { commentCount: count });
    }

    log(`✓ ${createdComments.length} reviews/comments seeded`, 'success');

    // ── SUMMARY ─────────────────────────────────────────────────
    console.log('\n');
    log('═══════════════════════════════════════════', 'success');
    log('  SEED COMPLETE — Summary', 'success');
    log('═══════════════════════════════════════════', 'success');
    log(`  Users:          ${createdUsers.length}`);
    log(`  Profiles:       ${createdProfiles.length}`);
    log(`  Guide Profiles: ${createdGuideProfiles.length}`);
    log(`  Posts:          ${createdPosts.length}`);
    log(`  Events:         ${createdEvents.length}`);
    log(`  Bookings:       ${createdBookings.length}`);
    log(`  Comments:       ${createdComments.length}`);
    log('═══════════════════════════════════════════', 'success');
    console.log('\n');

    log('Test Login Credentials:', 'warn');
    log('  Admin:    bisakhatuladhar7@gmail.com / Admin@123', 'warn');
    log('  Traveler: traveler1@test.com / Test@123', 'warn');
    log('  Guide:    guide1@test.com / Test@123', 'warn');
    console.log('\n');

  } catch (error) {
    log(`Seed failed: ${error.message}`, 'error');
    console.error(error);
  } finally {
    await mongoose.disconnect();
    log('Disconnected from MongoDB');
    process.exit(0);
  }
};

seedDatabase();
