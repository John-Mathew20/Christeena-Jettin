import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';

// Force fast fallback mock mode for isolated deterministic tests
process.env.MONGODB_URI = '';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../app.js');
const { connectDB } = await import('../config/db.js');
const { ENV } = await import('../config/env.js');

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('Wedding Platform — QR Auth, Upload Validation & Core API', () => {
  let adminToken = '';
  let guestToken = '';
  let createdGuestId = '';
  let qrInviteToken = '';
  let uploadedMemoryId = '';

  before(async () => {
    await connectDB();
  });

  after(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  describe('1. Public Endpoints & Health', () => {
    it('GET /health returns healthy', async () => {
      const res = await request(app).get('/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'healthy');
    });

    it('GET /api/weddings/christeena-jettin returns wedding, events, and quote', async () => {
      const res = await request(app).get('/api/weddings/christeena-jettin');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.wedding);
      assert.ok(Array.isArray(res.body.events));
      assert.ok(res.body.events.length >= 2);
    });

    it('GET /api/events returns events list', async () => {
      const res = await request(app).get('/api/events');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(Array.isArray(res.body.events));
    });

    it('GET /api/memories/approved returns only approved memories', async () => {
      const res = await request(app).get('/api/memories/approved');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.memories.every((m) => m.status === 'approved'));
    });

    it('GET /api/nonexistent returns 404 JSON', async () => {
      const res = await request(app).get('/api/nonexistent');
      assert.equal(res.status, 404);
      assert.equal(res.body.success, false);
    });
  });

  describe('2. Unauthenticated Upload & Auth Guards', () => {
    it('POST /api/memories/upload without auth returns 401', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .attach('image', TINY_PNG, { filename: 'test.png', contentType: 'image/png' });
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });

    it('GET /api/memories/mine without auth returns 401', async () => {
      const res = await request(app).get('/api/memories/mine');
      assert.equal(res.status, 401);
    });

    it('GET /api/admin/dashboard without auth returns 401', async () => {
      const res = await request(app).get('/api/admin/dashboard');
      assert.equal(res.status, 401);
    });

    it('GET /api/auth/me without auth returns 401', async () => {
      const res = await request(app).get('/api/auth/me');
      assert.equal(res.status, 401);
    });
  });

  describe('3. Admin Login, Guest Creation & QR Generation', () => {
    it('POST /api/auth/admin rejects invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/admin')
        .send({ email: 'admin@example.com', password: 'WrongPassword!' });
      assert.equal(res.status, 401);
    });

    it('POST /api/auth/admin succeeds with demo admin credentials', async () => {
      const res = await request(app)
        .post('/api/auth/admin')
        .send({ email: ENV.ADMIN_EMAIL, password: ENV.ADMIN_PASSWORD });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.user.role, 'admin');
      adminToken = res.body.token;
      assert.ok(adminToken);
    });

    it('Admin cannot upload to guest-only /api/memories/upload (returns 403)', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('image', TINY_PNG, { filename: 'admin.png', contentType: 'image/png' });
      assert.equal(res.status, 403);
    });

    it('Admin creates a guest with maxUploads=2 and generates QR code pointing to /upload?invite=...', async () => {
      const uniqueUser = `qa.tester.${Date.now()}`;
      const createRes = await request(app)
        .post('/api/admin/guests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: uniqueUser,
          displayName: 'QA Tester Family',
          passcode: 'QaPass2026!',
          tableNumber: 'Table 9',
          maxUploads: 2,
        });
      assert.equal(createRes.status, 201);
      createdGuestId = createRes.body.guest._id;
      assert.ok(createdGuestId);

      const qrRes = await request(app)
        .get(`/api/admin/guests/${createdGuestId}/qr`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(qrRes.status, 200);
      assert.equal(qrRes.body.success, true);
      assert.ok(qrRes.body.qrDataUrl.startsWith('data:image/png;base64,'));

      const parsedUrl = new URL(qrRes.body.inviteUrl);
      assert.equal(parsedUrl.pathname, '/upload');
      qrInviteToken = parsedUrl.searchParams.get('invite');
      assert.ok(qrInviteToken);
    });
  });

  describe('4. Scannable QR Login & Upload Validation', () => {
    it('Cannot use raw QR invitation token directly as Bearer auth', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${qrInviteToken}`)
        .attach('image', TINY_PNG, { filename: 'test.png', contentType: 'image/png' });
      assert.equal(res.status, 401);
    });

    it('POST /api/auth/guest/qr rejects tampered token', async () => {
      const res = await request(app)
        .post('/api/auth/guest/qr')
        .send({ invitationToken: `${qrInviteToken}tamper` });
      assert.equal(res.status, 401);
    });

    it('POST /api/auth/guest/qr logs in guest directly with valid QR token', async () => {
      const res = await request(app)
        .post('/api/auth/guest/qr')
        .send({ invitationToken: qrInviteToken });
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.user.role, 'guest');
      assert.equal(res.body.user.displayName, 'QA Tester Family');
      guestToken = res.body.token;
      assert.ok(guestToken);
    });

    it('Guest cannot access admin endpoints (returns 403)', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${guestToken}`);
      assert.equal(res.status, 403);
    });

    it('Rejects upload with no file (returns 400)', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'wedding');
      assert.equal(res.status, 400);
    });

    it('Rejects unsupported file type e.g. text/plain (returns 400)', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .attach('image', Buffer.from('not an image'), {
          filename: 'malware.txt',
          contentType: 'text/plain',
        });
      assert.equal(res.status, 400);
    });

    it('Rejects invalid eventType (returns 400)', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'invalid_event')
        .attach('image', TINY_PNG, { filename: 'photo.png', contentType: 'image/png' });
      assert.equal(res.status, 400);
    });

    it('Rejects caption longer than 500 characters (returns 400)', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'wedding')
        .field('caption', 'x'.repeat(501))
        .attach('image', TINY_PNG, { filename: 'photo.png', contentType: 'image/png' });
      assert.equal(res.status, 400);
    });

    it('Allows authenticated guest to upload valid PNG, keeps status pending', async () => {
      const res = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'wedding')
        .field('caption', 'Blessings from QA Tester!')
        .attach('image', TINY_PNG, { filename: 'wedding1.png', contentType: 'image/png' });
      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.memory.status, 'pending');
      assert.equal(res.body.memory.uploader.name, 'QA Tester Family');
      uploadedMemoryId = res.body.memory._id;

      // Verify not in public approved gallery yet
      const approvedRes = await request(app).get('/api/memories/approved');
      assert.equal(
        approvedRes.body.memories.some((m) => m._id === uploadedMemoryId),
        false
      );
    });

    it('Enforces per-guest maxUploads quota (2 max -> 3rd upload returns 403)', async () => {
      // 2nd upload succeeds
      const second = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'engagement')
        .attach('image', TINY_PNG, { filename: 'wedding2.png', contentType: 'image/png' });
      assert.equal(second.status, 201);

      // 3rd upload hits quota
      const third = await request(app)
        .post('/api/memories/upload')
        .set('Authorization', `Bearer ${guestToken}`)
        .field('eventType', 'engagement')
        .attach('image', TINY_PNG, { filename: 'wedding3.png', contentType: 'image/png' });
      assert.equal(third.status, 403);
    });

    it('Guest can view /api/memories/mine and delete their own upload, freeing quota', async () => {
      const mineRes = await request(app)
        .get('/api/memories/mine')
        .set('Authorization', `Bearer ${guestToken}`);
      assert.equal(mineRes.status, 200);
      assert.equal(mineRes.body.memories.length, 2);

      const delRes = await request(app)
        .delete(`/api/memories/${uploadedMemoryId}`)
        .set('Authorization', `Bearer ${guestToken}`);
      assert.equal(delRes.status, 200);

      // Another guest cannot delete someone else's photo
      const otherGuestRes = await request(app)
        .post('/api/admin/guests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: `qa.other.${Date.now()}`,
          displayName: 'Other QA Guest',
          passcode: 'OtherQa2026!',
        });
      assert.equal(otherGuestRes.status, 201);
      const otherGuestLogin = await request(app)
        .post('/api/auth/guest')
        .send({
          username: otherGuestRes.body.guest.username,
          passcode: 'OtherQa2026!',
        });
      assert.equal(otherGuestLogin.status, 200);
      const otherToken = otherGuestLogin.body.token;

      const remaining = mineRes.body.memories.find((m) => m._id !== uploadedMemoryId);
      const forbiddenDel = await request(app)
        .delete(`/api/memories/${remaining._id}`)
        .set('Authorization', `Bearer ${otherToken}`);
      assert.equal(forbiddenDel.status, 403);

      // Admin approves remaining photo -> now appears in public gallery
      const approveRes = await request(app)
        .patch(`/api/admin/photos/${remaining._id}/approve`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(approveRes.status, 200);

      const approvedAfter = await request(app).get('/api/memories/approved');
      assert.equal(
        approvedAfter.body.memories.some((m) => m._id === remaining._id),
        true
      );

      // Clean up test photo so we don't pollute DB
      const cleanupRes = await request(app)
        .delete(`/api/admin/photos/${remaining._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      assert.equal(cleanupRes.status, 200);
    });
  });
});
