import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { ENV } from '../config/env.js';
import { Wedding } from '../models/Wedding.js';
import { Event } from '../models/Event.js';
import { Guest } from '../models/Guest.js';
import { Memory } from '../models/Memory.js';
import { Quote } from '../models/Quote.js';
import { Admin } from '../models/Admin.js';
import { mockStore } from './mockStore.js';

export async function seedDemoData() {
  console.log('--- Starting Idempotent Demo Seeding ---');
  await connectDB();

  if (mongoose.connection.readyState !== 1) {
    console.log('[Seed] Notice: MongoDB not connected. In-memory demo store is already pre-populated.');
    return;
  }

  // 1. Seed or Update Wedding
  let wedding = await Wedding.findOne({ slug: 'christeena-jettin' });
  if (!wedding) {
    wedding = await Wedding.create(mockStore.wedding);
    console.log('[Seed] Created Christeena & Jettin Wedding Document');
  } else {
    console.log('[Seed] Existing Wedding Document found, updating fields');
    Object.assign(wedding, {
      ...mockStore.wedding,
      audioTrack: wedding.audioTrack || mockStore.wedding.audioTrack,
    });
    await wedding.save();
  }

  // 2. Seed or Update Events
  for (const eventData of mockStore.events) {
    const { _id, ...rest } = eventData;
    const existing = await Event.findOne({ weddingId: wedding._id, type: rest.type });
    if (!existing) {
      await Event.create({ ...rest, weddingId: wedding._id });
      console.log(`[Seed] Created event: ${rest.title}`);
    } else {
      Object.assign(existing, rest);
      await existing.save();
      console.log(`[Seed] Updated event: ${rest.title}`);
    }
  }

  // 3. Seed Scripture Quote
  const existingQuote = await Quote.findOne({ weddingId: wedding._id });
  if (!existingQuote) {
    const { _id, ...restQuote } = mockStore.quote;
    await Quote.create({ ...restQuote, weddingId: wedding._id });
    console.log('[Seed] Created Scripture Quote');
  }

  // 4. Seed Demo Admin
  const adminEmail = ENV.ADMIN_EMAIL.toLowerCase();
  let admin = await Admin.findOne({ email: adminEmail });
  const adminPasswordHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, 10);

  if (!admin) {
    admin = await Admin.create({
      email: adminEmail,
      displayName: 'Eleanor Vance (Concierge Admin)',
      passwordHash: adminPasswordHash,
      role: 'admin',
      isActive: true,
    });
    console.log(`[Seed] Created Demo Admin (${adminEmail})`);
  } else {
    admin.passwordHash = adminPasswordHash;
    admin.isActive = true;
    await admin.save();
    console.log(`[Seed] Updated Demo Admin credentials (${adminEmail})`);
  }

  // 5. Seed Demo Guest
  const guestUsername = ENV.GUEST_USERNAME.toLowerCase();
  let guest = await Guest.findOne({ weddingId: wedding._id, username: guestUsername });
  const guestPasscodeHash = await bcrypt.hash(ENV.GUEST_PASSCODE, 10);

  if (!guest) {
    guest = await Guest.create({
      weddingId: wedding._id,
      username: guestUsername,
      displayName: 'Eleanor Vance & Family',
      passcodeHash: guestPasscodeHash,
      invitationTokenPlain: 'demo_token_christeena_jettin',
      role: 'guest',
      tableNumber: 'Table 4',
      maxUploads: 25,
      isActive: true,
    });
    console.log(`[Seed] Created Demo Guest (${guestUsername})`);
  } else {
    guest.passcodeHash = guestPasscodeHash;
    guest.isActive = true;
    await guest.save();
    console.log(`[Seed] Updated Demo Guest credentials (${guestUsername})`);
  }

  // 6. Seed Sample Memories
  for (const mem of mockStore.memories) {
    const { _id, ...restMem } = mem;
    const existingMem = await Memory.findOne({ 'image.publicId': restMem.image.publicId });
    if (!existingMem) {
      await Memory.create({
        ...restMem,
        weddingId: wedding._id,
        guestId: guest._id,
      });
      console.log(`[Seed] Created memory: ${restMem.caption.substring(0, 30)}...`);
    }
  }

  console.log('--- Seeding Completed Successfully ---');
}

// Run standalone if executed directly
if (process.argv[1]?.endsWith('seedDemo.js')) {
  seedDemoData()
    .then(() => {
      console.log('Seeding script finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}
