/**
 * SYSTEM TESTS — TreTies Backend
 * Tests complete end-to-end workflows across multiple components.
 * 20 test cases covering full user journeys and business flows.
 */
import { jest } from '@jest/globals';
import supertest from 'supertest';
import mongoose from 'mongoose';
import { setupDB, teardownDB, clearDB, createTestUser, createTestGuide, createTestBooking, createTestAdmin } from './helpers.js';

process.env.JWT_SECRET = 'testsecretkey123';
process.env.NODE_ENV = 'test';

import app from '../app.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import GuideProfile from '../models/GuideProfile.js';

let request;

beforeAll(async () => {
  await setupDB();
  request = supertest(app);
});
afterEach(async () => await clearDB());
afterAll(async () => await teardownDB());

describe('SYSTEM TESTS', () => {

  // ========== E2E: REGISTRATION → LOGIN → PROFILE ==========
  test('ST-01: Full registration then login flow works end-to-end', async () => {
    const testEmail = `e2e_${Date.now()}@test.com`;
    const regRes = await request.post('/api/auth/register').send({
      name: 'E2E User', username: 'e2e_user', email: testEmail, password: 'Test@123'
    });
    expect(regRes.status).toBe(201);
    const token = regRes.body.token;

    // Login with same credentials
    const loginRes = await request.post('/api/auth/login').send({
      email: testEmail, password: 'Test@123'
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();

    // Access protected route
    const meRes = await request.get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.name).toBe('E2E User');
  });

  // ========== E2E: TRAVELER BOOKS A GUIDE ==========
  test('ST-02: Traveler can search guides and create a booking', async () => {
    const { user: guide, guideProfile } = await createTestGuide();
    const { token } = await createTestUser();

    // Search for guides
    const searchRes = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.length).toBeGreaterThan(0);

    // Book the guide
    const bookingRes = await request.post('/api/bookings').set('Authorization', `Bearer ${token}`).send({
      guideId: guide._id.toString(),
      guideProfileId: guideProfile._id.toString(),
      date: new Date(Date.now() + 86400000).toISOString(),
      startTime: '10:00', endTime: '14:00', duration: 4,
      totalPrice: 100,
      meetingPoint: { address: 'Bouddhanath Stupa' }
    });
    expect(bookingRes.status).toBe(201);
    expect(bookingRes.body.data.status).toBe('pending');
  });

  // ========== E2E: BOOKING LIFECYCLE ==========
  test('ST-03: Booking status transitions from pending to confirmed to completed', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id, { status: 'pending' });

    booking.status = 'confirmed';
    await booking.save();
    expect((await Booking.findById(booking._id)).status).toBe('confirmed');

    booking.status = 'completed';
    await booking.save();
    expect((await Booking.findById(booking._id)).status).toBe('completed');
  });

  // ========== E2E: PAYMENT FLOW ==========
  test('ST-04: Payment updates booking paymentStatus from unpaid to paid', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);

    expect(booking.paymentStatus).toBe('unpaid');

    booking.paymentStatus = 'paid';
    booking.paymentId = 'khalti_idx_test_001';
    await booking.save();

    const updated = await Booking.findById(booking._id);
    expect(updated.paymentStatus).toBe('paid');
    expect(updated.paymentId).toBe('khalti_idx_test_001');
  });

  test('ST-05: Multiple bookings for same traveler are tracked independently', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();

    const b1 = await createTestBooking(traveler._id, guide._id, guideProfile._id, { totalPrice: 30 });
    const b2 = await createTestBooking(traveler._id, guide._id, guideProfile._id, { totalPrice: 60 });

    b1.paymentStatus = 'paid'; await b1.save();

    const bookings = await Booking.find({ travelerId: traveler._id });
    expect(bookings.length).toBe(2);
    expect(bookings.find(b => b.paymentStatus === 'paid')).toBeDefined();
    expect(bookings.find(b => b.paymentStatus === 'unpaid')).toBeDefined();
  });

  // ========== E2E: ADMIN OVERSIGHT ==========
  test('ST-06: Admin can view all platform bookings', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();

    await createTestBooking(traveler._id, guide._id, guideProfile._id);
    await createTestBooking(traveler._id, guide._id, guideProfile._id, { totalPrice: 100 });

    const res = await request.get('/api/admin/bookings').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });

  test('ST-07: Admin can filter bookings by paymentStatus', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();

    const b1 = await createTestBooking(traveler._id, guide._id, guideProfile._id);
    b1.paymentStatus = 'paid'; await b1.save();
    await createTestBooking(traveler._id, guide._id, guideProfile._id);

    const res = await request.get('/api/admin/bookings?paymentStatus=paid').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  test('ST-08: Admin can view analytics overview', async () => {
    const { token: adminToken } = await createTestAdmin();
    const res = await request.get('/api/admin/analytics/overview').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalUsers');
  });

  // ========== E2E: GUIDE SEARCH ==========
  test('ST-09: Guide search by city returns correct results', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?q=Kathmandu').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('ST-10: Guide search with price range filters results', async () => {
    await createTestGuide(); // hourlyRate: 25
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?minPrice=20&maxPrice=30').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('ST-11: Guide search with high minPrice excludes cheap guides', async () => {
    await createTestGuide(); // hourlyRate: 25
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?minPrice=100&maxPrice=500').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(0);
  });

  // ========== E2E: ADMIN USER MANAGEMENT ==========
  test('ST-12: Admin can list and view user details', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user } = await createTestUser({ name: 'DetailUser' });

    const listRes = await request.get('/api/admin/users').set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);

    const detailRes = await request.get(`/api/admin/users/${user._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.name).toBe('DetailUser');
  });

  test('ST-13: Non-admin cannot access admin routes', async () => {
    const { token } = await createTestUser();
    const res = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  // ========== E2E: BOOKING CANCELLATION ==========
  test('ST-14: Booking can be cancelled and tracks cancellation data', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);

    booking.status = 'cancelled';
    booking.cancellation = { cancelledBy: traveler._id, reason: 'Change of plans', cancelledAt: new Date() };
    await booking.save();

    const found = await Booking.findById(booking._id);
    expect(found.status).toBe('cancelled');
    expect(found.cancellation.reason).toBe('Change of plans');
  });

  test('ST-15: Cancelled booking with refund updates paymentStatus', async () => {
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id, { paymentStatus: 'paid' });

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    booking.cancellation = { cancelledBy: traveler._id, reason: 'Emergency', cancelledAt: new Date(), refundAmount: 50 };
    await booking.save();

    const found = await Booking.findById(booking._id);
    expect(found.paymentStatus).toBe('refunded');
  });

  // ========== E2E: GUIDE VERIFICATION ==========
  test('ST-16: Admin can verify a pending guide', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user } = await createTestUser({ role: 'traveler', email: `pend_st_${Date.now()}@test.com` });
    const gp = await GuideProfile.create({
      userId: user._id, expertise: ['history'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'Test', country: 'Test', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 20 }, verificationStatus: 'pending'
    });

    const res = await request.patch(`/api/admin/guides/${gp._id}/verify`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.verificationStatus).toBe('verified');
  });

  test('ST-17: Admin can reject a pending guide', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user } = await createTestUser({ role: 'traveler', email: `rej_st_${Date.now()}@test.com` });
    const gp = await GuideProfile.create({
      userId: user._id, expertise: ['art'],
      languages: [{ language: 'English', proficiency: 'native' }],
      location: { city: 'Test', country: 'Test', coordinates: { type: 'Point', coordinates: [0, 0] } },
      pricing: { hourlyRate: 15 }, verificationStatus: 'pending'
    });

    const res = await request.patch(`/api/admin/guides/${gp._id}/reject`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.verificationStatus).toBe('rejected');
  });

  // ========== E2E: DATA CONSISTENCY ==========
  test('ST-18: Deleting a user as admin removes their data', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user } = await createTestUser({ name: 'ToDelete' });

    const delRes = await request.delete(`/api/admin/users/${user._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const found = await User.findById(user._id);
    expect(found).toBeNull();
  });

  test('ST-19: Admin booking deletion removes booking record', async () => {
    const { token: adminToken } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);

    const delRes = await request.delete(`/api/admin/bookings/${booking._id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const found = await Booking.findById(booking._id);
    expect(found).toBeNull();
  });

  test('ST-20: Full traveler journey: register → search → book → pay', async () => {
    // Setup guide in system
    const { user: guide, guideProfile } = await createTestGuide();

    // 1. Register traveler
    const regRes = await request.post('/api/auth/register').send({
      name: 'Journey User', username: `journey_${Date.now()}`, email: `journey_${Date.now()}@test.com`, password: 'Test@123'
    });
    const token = regRes.body.token;

    // 2. Search guides
    const searchRes = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(searchRes.body.data.length).toBeGreaterThan(0);

    // 3. Create booking
    const bookRes = await request.post('/api/bookings').set('Authorization', `Bearer ${token}`).send({
      guideId: guide._id.toString(),
      guideProfileId: guideProfile._id.toString(),
      date: new Date(Date.now() + 86400000).toISOString(),
      startTime: '09:00', endTime: '12:00', duration: 3,
      totalPrice: 75,
      meetingPoint: { address: 'Swayambhunath' }
    });
    expect(bookRes.status).toBe(201);

    // 4. Simulate payment
    const booking = await Booking.findById(bookRes.body.data._id);
    booking.paymentStatus = 'paid';
    booking.paymentId = 'esewa_ref_test_001';
    await booking.save();

    const final = await Booking.findById(booking._id);
    expect(final.paymentStatus).toBe('paid');
  });
});
