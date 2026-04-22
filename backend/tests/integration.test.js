/**
 * INTEGRATION TESTS — TreTies Backend
 * Tests API endpoints with real HTTP requests via Supertest.
 * 20 test cases covering auth, guides, bookings, payments, and admin APIs.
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

let request;

beforeAll(async () => {
  await setupDB();
  request = supertest(app);
});

afterEach(async () => await clearDB());
afterAll(async () => await teardownDB());

describe('INTEGRATION TESTS', () => {

  // ========== AUTH ENDPOINTS ==========
  test('IT-01: POST /api/auth/register creates a new user', async () => {
    const res = await request.post('/api/auth/register').send({
      name: 'New User', username: 'newuser', email: 'newuser@test.com', password: 'Test@123'
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  test('IT-02: POST /api/auth/login returns token for valid credentials', async () => {
    // Register first
    await request.post('/api/auth/register').send({
      name: 'Login Test', username: 'logintest', email: 'login@test.com', password: 'Test@123'
    });
    const res = await request.post('/api/auth/login').send({
      email: 'login@test.com', password: 'Test@123'
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('IT-03: POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request.post('/api/auth/login').send({
      email: 'nobody@test.com', password: 'wrong'
    });
    expect(res.status).toBe(401);
  });

  test('IT-04: GET /api/auth/me returns current user with valid token', async () => {
    const { token } = await createTestUser();
    const res = await request.get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.name).toBe('Test User');
  });

  test('IT-05: GET /api/auth/me rejects request without token', async () => {
    const res = await request.get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  // ========== GUIDE ENDPOINTS ==========
  test('IT-06: GET /api/guides returns verified guides', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('IT-07: GET /api/guides filters by expertise', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?expertise=history').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('IT-08: GET /api/guides returns empty for non-matching filter', async () => {
    await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get('/api/guides?expertise=nightlife').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(0);
  });

  test('IT-09: GET /api/guides/:id returns specific guide', async () => {
    const { guideProfile } = await createTestGuide();
    const { token } = await createTestUser();
    const res = await request.get(`/api/guides/${guideProfile._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.bio).toContain('testing');
  });

  test('IT-10: GET /api/guides/:id returns 404 for invalid id', async () => {
    const { token } = await createTestUser();
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request.get(`/api/guides/${fakeId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  // ========== BOOKING ENDPOINTS ==========
  test('IT-11: GET /api/bookings returns user bookings', async () => {
    const { user: traveler, token } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    await createTestBooking(traveler._id, guide._id, guideProfile._id);
    
    const res = await request.get('/api/bookings').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  test('IT-12: POST /api/bookings creates a new booking', async () => {
    const { token } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    
    const res = await request.post('/api/bookings').set('Authorization', `Bearer ${token}`).send({
      guideId: guide._id.toString(),
      guideProfileId: guideProfile._id.toString(),
      date: new Date(Date.now() + 86400000).toISOString(),
      startTime: '10:00', endTime: '12:00', duration: 2,
      totalPrice: 60,
      meetingPoint: { address: 'Thamel, Kathmandu' }
    });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('pending');
  });

  test('IT-13: GET /api/bookings/:id returns booking details', async () => {
    const { user: traveler, token } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    const booking = await createTestBooking(traveler._id, guide._id, guideProfile._id);
    
    const res = await request.get(`/api/bookings/${booking._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totalPrice).toBe(50);
  });

  // ========== ADMIN ENDPOINTS ==========
  test('IT-14: GET /api/admin/users requires admin role', async () => {
    const { token } = await createTestUser(); // traveler role
    const res = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('IT-15: GET /api/admin/users returns all users for admin', async () => {
    const { token } = await createTestAdmin();
    await createTestUser({ email: `extra_${Date.now()}@test.com` });
    const res = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('IT-16: GET /api/admin/bookings returns all bookings for admin', async () => {
    const { token } = await createTestAdmin();
    const { user: traveler } = await createTestUser();
    const { user: guide, guideProfile } = await createTestGuide();
    await createTestBooking(traveler._id, guide._id, guideProfile._id);
    
    const res = await request.get('/api/admin/bookings').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  test('IT-17: GET /api/admin/analytics/overview returns stats for admin', async () => {
    const { token } = await createTestAdmin();
    const res = await request.get('/api/admin/analytics/overview').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totalUsers).toBeDefined();
  });

  // ========== PAYMENT ENDPOINTS ==========
  test('IT-18: POST /api/payments/khalti/verify rejects missing params', async () => {
    const { token } = await createTestUser();
    const res = await request.post('/api/payments/khalti/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({ token: 'abc' }); // missing amount and bookingId
    expect(res.status).toBe(400);
  });

  // ========== PROFILE ENDPOINTS ==========
  test('IT-19: GET /api/profiles/me returns user profile', async () => {
    const { user, token } = await createTestUser();
    // Create profile
    await mongoose.model('Profile').create({ user: user._id, bio: 'Test bio' });
    const res = await request.get('/api/profiles/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('IT-20: POST /api/auth/register rejects duplicate email', async () => {
    await request.post('/api/auth/register').send({
      name: 'First', username: 'first_it', email: 'dup_it@test.com', password: 'Test@123'
    });
    const res = await request.post('/api/auth/register').send({
      name: 'Second', username: 'second_it', email: 'dup_it@test.com', password: 'Test@123'
    });
    expect(res.status).toBe(400);
  });
});
