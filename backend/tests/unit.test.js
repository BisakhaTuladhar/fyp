/**
 * UNIT TESTS — TreTies Backend
 * Tests individual functions and model validations in isolation.
 * 20 test cases covering models, utilities, and controller logic.
 */
import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { setupDB, teardownDB, clearDB, createTestUser, createTestGuide, createTestBooking } from './helpers.js';

import User from '../models/User.js';
import Booking from '../models/Booking.js';
import GuideProfile from '../models/GuideProfile.js';
import Profile from '../models/Profile.js';
import AppError from '../utils/AppError.js';

// Set JWT_SECRET for tests
process.env.JWT_SECRET = 'testsecretkey123';

beforeAll(async () => await setupDB());
afterEach(async () => await clearDB());
afterAll(async () => await teardownDB());

describe('UNIT TESTS', () => {

  // ========== USER MODEL ==========
  test('UT-01: User model creates a valid user with required fields', async () => {
    const user = await User.create({ name: 'John Doe', username: 'johndoe', email: 'john@test.com', password: 'Pass@123' });
    expect(user._id).toBeDefined();
    expect(user.name).toBe('John Doe');
    expect(user.email).toBe('john@test.com');
    expect(user.role).toBe('traveler'); // default role
  });

  test('UT-02: User model rejects creation without required email', async () => {
    await expect(User.create({ name: 'No Email', password: 'Pass@123' }))
      .rejects.toThrow();
  });

  test('UT-03: User model rejects duplicate email', async () => {
    await User.create({ name: 'First', username: 'first_user', email: 'dup@test.com', password: 'Pass@123' });
    await expect(User.create({ name: 'Second', username: 'second_user', email: 'dup@test.com', password: 'Pass@123' }))
      .rejects.toThrow();
  });

  test('UT-04: User model enforces valid role enum values', async () => {
    await expect(User.create({ name: 'Bad Role', username: 'badrole', email: 'bad@test.com', password: 'Pass@123', role: 'superadmin' }))
      .rejects.toThrow();
  });

  test('UT-05: User model hashes password before saving', async () => {
    const user = await User.create({ name: 'Hash Test', username: 'hashtest', email: 'hash@test.com', password: 'PlainText@1' });
    expect(user.password).not.toBe('PlainText@1');
    const isMatch = await bcrypt.compare('PlainText@1', user.password);
    expect(isMatch).toBe(true);
  });

  // ========== BOOKING MODEL ==========
  test('UT-06: Booking model creates a valid booking', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);
    expect(booking._id).toBeDefined();
    expect(booking.status).toBe('confirmed');
    expect(booking.paymentStatus).toBe('unpaid');
  });

  test('UT-07: Booking model rejects invalid status enum', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    await expect(createTestBooking(traveler._id, guide._id, guideProfile._id, { status: 'invalid_status' }))
      .rejects.toThrow();
  });

  test('UT-08: Booking model rejects invalid paymentStatus enum', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    await expect(createTestBooking(traveler._id, guide._id, guideProfile._id, { paymentStatus: 'bitcoin' }))
      .rejects.toThrow();
  });

  test('UT-09: Booking totalPrice stores numeric values correctly', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id, { totalPrice: 99.99 });
    expect(booking.totalPrice).toBe(99.99);
  });

  test('UT-10: Booking default currency is USD', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await Booking.create({
      travelerId: traveler._id, guideId: guide._id, guideProfileId: guideProfile._id,
      date: new Date(), startTime: '09:00', endTime: '11:00', duration: 2, totalPrice: 40,
      meetingPoint: { address: 'Test Location' }
    });
    expect(booking.currency).toBe('USD');
  });

  // ========== GUIDE PROFILE MODEL ==========
  test('UT-11: GuideProfile creates with valid expertise enum values', async () => {
    const { guideProfile } = await createTestGuide();
    expect(guideProfile.expertise).toContain('history');
    expect(guideProfile.expertise).toContain('food');
  });

  test('UT-12: GuideProfile rejects invalid expertise value', async () => {
    const { user } = await createTestUser({ role: 'guide', username: `badexp_${Date.now()}`, email: `badexp_${Date.now()}@test.com` });
    await expect(GuideProfile.create({
      userId: user._id, expertise: ['quantum_physics'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'Test', country: 'Test', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 10 },
      meetingPoint: { address: 'n/a' }
    })).rejects.toThrow();
  });

  test('UT-13: GuideProfile default verificationStatus is pending', async () => {
    const { user } = await createTestUser({ role: 'guide', username: `pending_${Date.now()}`, email: `pending_${Date.now()}@test.com` });
    const gp = await GuideProfile.create({
      userId: user._id, expertise: ['history'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'Test', country: 'Test', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 10 }
    });
    expect(gp.verificationStatus).toBe('pending');
  });

  test('UT-14: GuideProfile gallery enforces max 10 images', async () => {
    const { user } = await createTestUser({ role: 'guide', username: `gallery_${Date.now()}`, email: `gallery_${Date.now()}@test.com` });
    const tooMany = Array(11).fill('https://img.com/photo.jpg');
    await expect(GuideProfile.create({
      userId: user._id, expertise: ['art'], gallery: tooMany,
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'Test', country: 'Test', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 10 }
    })).rejects.toThrow();
  });

  // ========== UTILITY / APPERROR ==========
  test('UT-15: AppError creates error with correct status code and message', () => {
    const error = new AppError('Not Found', 404);
    expect(error.message).toBe('Not Found');
    expect(error.statusCode).toBe(404);
    expect(error.status).toBe('fail');
  });

  test('UT-16: AppError sets status to "error" for 500 codes', () => {
    const error = new AppError('Server Error', 500);
    expect(error.status).toBe('error');
  });

  // ========== JWT TOKEN ==========
  test('UT-17: JWT token generation produces valid token', () => {
    const token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe('user123');
  });

  test('UT-18: JWT token verification rejects tampered tokens', () => {
    const token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET);
    expect(() => jwt.verify(token + 'tampered', process.env.JWT_SECRET)).toThrow();
  });

  // ========== PASSWORD HASHING ==========
  test('UT-19: bcrypt hash and compare works correctly', async () => {
    const hash = await bcrypt.hash('MyPassword!', 10);
    expect(await bcrypt.compare('MyPassword!', hash)).toBe(true);
    expect(await bcrypt.compare('WrongPassword', hash)).toBe(false);
  });

  test('UT-20: Booking can update paymentStatus from unpaid to paid', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);
    
    booking.paymentStatus = 'paid';
    booking.paymentId = 'khalti_test_123';
    await booking.save();
    
    const updated = await Booking.findById(booking._id);
    expect(updated.paymentStatus).toBe('paid');
    expect(updated.paymentId).toBe('khalti_test_123');
  });
});
