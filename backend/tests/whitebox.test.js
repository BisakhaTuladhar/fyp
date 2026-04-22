/**
 * WHITE BOX TESTS — TreTies Backend
 * Tests internal code paths, boundary conditions, and edge cases.
 * 20 test cases covering branching logic, error paths, and data validation.
 */
import { jest } from '@jest/globals';
import supertest from 'supertest';
import mongoose from 'mongoose';
import { setupDB, teardownDB, clearDB, createTestUser, createTestGuide, createTestBooking, createTestAdmin } from './helpers.js';

process.env.JWT_SECRET = 'testsecretkey123';
process.env.NODE_ENV = 'test';

import app from '../app.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import GuideProfile from '../models/GuideProfile.js';
import AppError from '../utils/AppError.js';

let request;

beforeAll(async () => {
  await setupDB();
  request = supertest(app);
});
afterEach(async () => await clearDB());
afterAll(async () => await teardownDB());

describe('WHITE BOX TESTS', () => {

  // ========== AUTH MIDDLEWARE PATHS ==========
  test('WB-01: Auth middleware rejects request with no Authorization header', async () => {
    const res = await request.get('/api/guides');
    expect(res.status).toBe(401);
    expect(res.body.message).toContain('Not authorized');
  });

  test('WB-02: Auth middleware rejects malformed Bearer token', async () => {
    const res = await request.get('/api/guides').set('Authorization', 'Bearer invalidtoken123');
    expect(res.status).toBe(401);
  });

  test('WB-03: Auth middleware rejects expired JWT token', async () => {
    const jwt = await import('jsonwebtoken');
    const expiredToken = jwt.default.sign({ id: new mongoose.Types.ObjectId() }, process.env.JWT_SECRET, { expiresIn: '0s' });
    await new Promise(r => setTimeout(r, 100));
    const res = await request.get('/api/guides').set('Authorization', `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
  });

  test('WB-04: Auth middleware rejects token for deleted user', async () => {
    const { user, token } = await createTestUser();
    await User.findByIdAndDelete(user._id);
    const res = await request.get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  // ========== ROLE AUTHORIZATION PATHS ==========
  test('WB-05: authorize middleware blocks traveler from admin routes', async () => {
    const { token } = await createTestUser({ role: 'traveler' });
    const res = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('WB-06: authorize middleware allows admin access to admin routes', async () => {
    const { token } = await createTestAdmin();
    const res = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  // ========== GUIDE SEARCH QUERY BUILDING ==========
  test('WB-07: Guide search excludes unverified guides', async () => {
    const { user } = await createTestUser({ role: 'guide', email: `unv_${Date.now()}@test.com` });
    await GuideProfile.create({
      userId: user._id, expertise: ['history'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'TestCity', country: 'TestCountry', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 10 }, verificationStatus: 'pending', isActive: true
    });

    const { token } = await createTestUser();
    const res = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(res.body.data.length).toBe(0);
  });

  test('WB-08: Guide search excludes inactive guides', async () => {
    const { user } = await createTestUser({ role: 'guide', email: `inact_${Date.now()}@test.com` });
    await GuideProfile.create({
      userId: user._id, expertise: ['history'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'TestCity', country: 'TestCountry', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 10 }, verificationStatus: 'verified', isActive: false
    });

    const { token } = await createTestUser();
    const res = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(res.body.data.length).toBe(0);
  });

  test('WB-09: Guide search handles empty q parameter gracefully', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?q=').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('WB-10: Guide search with multiple expertise values filters correctly', async () => {
    await createTestGuide(); 
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?expertise=history&expertise=food').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  // ========== BOOKING CONTROLLER EDGE CASES ==========
  test('WB-11: GET /api/bookings/:id returns 404 for non-existent booking', async () => {
    const { token } = await createTestUser();
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request.get(`/api/bookings/${fakeId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  test('WB-12: GET /api/bookings/:id returns 404 for malformed id', async () => {
    const { token } = await createTestUser();
    const res = await request.get('/api/bookings/invalid-id').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  // ========== ADMIN CONTROLLER EDGE CASES ==========
  test('WB-13: Admin getBookings with paymentStatus filter works', async () => {
    const { token } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();

    await createTestBooking(traveler._id, guide._id, guideProfile._id, { paymentStatus: 'paid', paymentId: 'test123' });
    await createTestBooking(traveler._id, guide._id, guideProfile._id, { paymentStatus: 'unpaid' });

    const paidRes = await request.get('/api/admin/bookings?paymentStatus=paid').set('Authorization', `Bearer ${token}`);
    expect(paidRes.body.data.length).toBe(1);
  });

  test('WB-14: Admin getBookings with search by user name', async () => {
    const { token } = await createTestAdmin();
    const { user: traveler } = await createTestUser({ name: 'UniqueSearchName' });
    const { user: guide, guideProfile } = await createTestGuide();
    await createTestBooking(traveler._id, guide._id, guideProfile._id);

    const res = await request.get('/api/admin/bookings?search=UniqueSearchName').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  // ========== APPERROR CLASS PATHS ==========
  test('WB-15: AppError isOperational flag is set to true', () => {
    const err = new AppError('Test error', 400);
    expect(err.isOperational).toBe(true);
  });

  test('WB-16: AppError captures stack trace', () => {
    const err = new AppError('Stack test', 500);
    expect(err.stack).toBeDefined();
    expect(err.stack).toContain('Stack test');
  });

  // ========== PAYMENT CONTROLLER PATHS ==========
  test('WB-17: Khalti verify rejects when params missing', async () => {
    const { token } = await createTestUser();
    const res = await request.post('/api/payments/khalti/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(res.status).toBe(400);
  });

  test('WB-18: Khalti verify rejects when bookingId missing', async () => {
    const { token } = await createTestUser();
    const res = await request.post('/api/payments/khalti/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({ token: 'test', amount: 100 });
    expect(res.status).toBe(400);
  });

  // ========== BOUNDARY CONDITIONS ==========
  test('WB-19: Guide search pagination defaults correctly', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(res.body.pagination.page).toBe(1);
  });

  test('WB-20: Admin bookings pagination with custom page and limit', async () => {
    const { token } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();

    for (let i = 0; i < 3; i++) {
      await createTestBooking(traveler._id, guide._id, guideProfile._id, { totalPrice: 10 * (i + 1) });
    }

    const res = await request.get('/api/admin/bookings?page=1&limit=2').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });
});
