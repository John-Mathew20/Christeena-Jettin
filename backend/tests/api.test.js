import { test, describe } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../app.js';
import { connectDB } from '../config/db.js';

describe('Backend API Integration Tests', () => {
  test('Health check endpoint returns 200', async () => {
    await connectDB();
    const res = await request(app).get('/health');
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.status, 'healthy');
  });

  test('Public wedding endpoint returns Christeena & Jettin details', async () => {
    const res = await request(app).get('/api/weddings/christeena-jettin');
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.wedding.couple.brideName, 'Christeena');
    assert.strictEqual(res.body.wedding.couple.groomName, 'Jettin');
  });

  test('Public approved memories endpoint returns memories array', async () => {
    const res = await request(app).get('/api/memories/approved');
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.memories));
  });

  test('Guest login with valid demo credentials succeeds', async () => {
    const res = await request(app).post('/api/auth/guest').send({
      username: 'demo.guest',
      passcode: 'GuestDemo2026!',
    });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.role, 'guest');
  });

  test('Guest login with invalid passcode is rejected with 401', async () => {
    const res = await request(app).post('/api/auth/guest').send({
      username: 'demo.guest',
      passcode: 'WrongPassword123',
    });
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  test('Memory uploads reject unauthenticated requests', async () => {
    const res = await request(app).post('/api/memories/upload');
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  test('Guest QR login rejects invalid invitation tokens', async () => {
    const res = await request(app).post('/api/auth/guest/qr').send({
      invitationToken: 'invalid-invitation-token',
    });
    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(res.body.success, false);
  });

  test('Admin login with valid demo credentials succeeds', async () => {
    const res = await request(app).post('/api/auth/admin').send({
      email: 'admin@example.com',
      password: 'AdminDemo2026!',
    });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.role, 'admin');
  });

  test('Personalized guest QR logs the invited guest in', async () => {
    const adminLogin = await request(app).post('/api/auth/admin').send({
      email: 'admin@example.com',
      password: 'AdminDemo2026!',
    });
    const guestsRes = await request(app)
      .get('/api/admin/guests')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    assert.strictEqual(guestsRes.statusCode, 200);
    assert.ok(guestsRes.body.guests.length > 0);

    const guest = guestsRes.body.guests[0];
    const qrRes = await request(app)
      .get(`/api/admin/guests/${guest._id}/qr`)
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    assert.strictEqual(qrRes.statusCode, 200);

    const invitationToken = new URL(qrRes.body.inviteUrl).searchParams.get('invite');
    assert.ok(invitationToken);
    const directUploadRes = await request(app)
      .post('/api/memories/upload')
      .set('Authorization', `Bearer ${invitationToken}`);
    assert.strictEqual(directUploadRes.statusCode, 401);

    const loginRes = await request(app).post('/api/auth/guest/qr').send({ invitationToken });
    assert.strictEqual(loginRes.statusCode, 200);
    assert.strictEqual(loginRes.body.user.id, guest._id);
    assert.strictEqual(loginRes.body.user.role, 'guest');
  });

  test('Admin sessions cannot upload guest memories', async () => {
    const adminLogin = await request(app).post('/api/auth/admin').send({
      email: 'admin@example.com',
      password: 'AdminDemo2026!',
    });
    const res = await request(app)
      .post('/api/memories/upload')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    assert.strictEqual(res.statusCode, 403);
  });

  test('Admin routes reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    assert.strictEqual(res.statusCode, 401);
  });

  test('Approved gallery management is restricted to admins', async () => {
    const res = await request(app).get('/api/admin/photos/approved');
    assert.strictEqual(res.statusCode, 401);
  });

  test('Photo deletion is restricted to admins', async () => {
    const res = await request(app).delete('/api/admin/photos/nonexistent-photo');
    assert.strictEqual(res.statusCode, 401);
  });

  test('Wedding audio upload route rejects unauthenticated requests', async () => {
    const res = await request(app).post('/api/admin/assets/audio');
    assert.strictEqual(res.statusCode, 401);
  });

  test('Wedding audio upload rejects unsupported file types', async () => {
    const adminLogin = await request(app).post('/api/auth/admin').send({
      email: 'admin@example.com',
      password: 'AdminDemo2026!',
    });
    const res = await request(app)
      .post('/api/admin/assets/audio')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .attach('audio', Buffer.from('not audio'), { filename: 'track.txt', contentType: 'text/plain' });
    assert.strictEqual(res.statusCode, 400);
    assert.match(res.body.message, /Unsupported audio type/);
  });

  test('Cleanup: disconnect database', async () => {
    const mongoose = (await import('mongoose')).default;
    await mongoose.disconnect();
  });
});
