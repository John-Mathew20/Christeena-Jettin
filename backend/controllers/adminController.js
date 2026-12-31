import QRCode from 'qrcode';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { Wedding } from '../models/Wedding.js';
import { Event } from '../models/Event.js';
import { Memory } from '../models/Memory.js';
import { Guest } from '../models/Guest.js';
import { Quote } from '../models/Quote.js';
import {
  uploadAudioToCloudinary,
  uploadToCloudinary,
  deleteFromCloudinary,
} from '../middleware/uploadMiddleware.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';
import { ENV } from '../config/env.js';

/**
 * GET /api/admin/dashboard
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const pending = mockStore.memories.filter((m) => m.status === 'pending').length;
    const approved = mockStore.memories.filter((m) => m.status === 'approved').length;
    const rejected = mockStore.memories.filter((m) => m.status === 'rejected').length;
    const guests = mockStore.guests.length;

    return res.json({
      success: true,
      stats: {
        pendingPhotos: pending,
        approvedPhotos: approved,
        rejectedPhotos: rejected,
        totalGuests: guests,
        totalMemories: mockStore.memories.length,
      },
    });
  }

  const [pendingPhotos, approvedPhotos, rejectedPhotos, totalGuests] = await Promise.all([
    Memory.countDocuments({ status: 'pending' }),
    Memory.countDocuments({ status: 'approved' }),
    Memory.countDocuments({ status: 'rejected' }),
    Guest.countDocuments({ isActive: true }),
  ]);

  res.json({
    success: true,
    stats: {
      pendingPhotos,
      approvedPhotos,
      rejectedPhotos,
      totalGuests,
      totalMemories: pendingPhotos + approvedPhotos + rejectedPhotos,
    },
  });
});

/**
 * GET /api/admin/photos/pending
 */
export const getPendingPhotos = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const photos = mockStore.memories.filter((m) => m.status === 'pending');
    return res.json({ success: true, count: photos.length, photos });
  }

  const photos = await Memory.find({ status: 'pending' }).sort({ createdAt: -1 });
  res.json({ success: true, count: photos.length, photos });
});

/**
 * GET /api/admin/photos/approved
 */
export const getApprovedPhotos = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const photos = mockStore.memories.filter((memory) => memory.status === 'approved');
    return res.json({ success: true, count: photos.length, photos });
  }

  const photos = await Memory.find({ status: 'approved' }).sort({ createdAt: -1 });
  res.json({ success: true, count: photos.length, photos });
});

/**
 * PATCH /api/admin/photos/:id/approve
 */
export const approvePhoto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const photo = mockStore.memories.find((m) => m._id === id);
    if (!photo) throw new ApiError(404, 'Photo not found in moderation queue');
    photo.status = 'approved';
    photo.isVisible = true;
    photo.reviewedAt = new Date();
    photo.reviewedBy = req.user ? req.user._id : 'admin';
    return res.json({ success: true, message: 'Photo approved and published to live gallery', photo });
  }

  const photo = await Memory.findByIdAndUpdate(
    id,
    {
      status: 'approved',
      isVisible: true,
      reviewedAt: new Date(),
      reviewedBy: req.user._id,
    },
    { new: true }
  );

  if (!photo) throw new ApiError(404, 'Photo not found');
  res.json({ success: true, message: 'Photo approved and published to live gallery', photo });
});

/**
 * PATCH /api/admin/photos/:id/reject
 */
export const rejectPhoto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const photo = mockStore.memories.find((m) => m._id === id);
    if (!photo) throw new ApiError(404, 'Photo not found');
    photo.status = 'rejected';
    photo.isVisible = false;
    photo.rejectionReason = reason || 'Off-topic or low quality';
    photo.reviewedAt = new Date();
    return res.json({ success: true, message: 'Photo rejected', photo });
  }

  const photo = await Memory.findByIdAndUpdate(
    id,
    {
      status: 'rejected',
      isVisible: false,
      rejectionReason: reason || 'Declined during concierge curation',
      reviewedAt: new Date(),
      reviewedBy: req.user._id,
    },
    { new: true }
  );

  if (!photo) throw new ApiError(404, 'Photo not found');
  res.json({ success: true, message: 'Photo rejected', photo });
});

/**
 * POST /api/admin/photos/batch-approve
 */
export const batchApprovePhotos = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, 'Please select at least one photo ID');
  }

  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    mockStore.memories.forEach((m) => {
      if (ids.includes(m._id)) {
        m.status = 'approved';
        m.isVisible = true;
        m.reviewedAt = new Date();
      }
    });
    return res.json({ success: true, message: `Approved ${ids.length} photographs` });
  }

  await Memory.updateMany(
    { _id: { $in: ids } },
    {
      status: 'approved',
      isVisible: true,
      reviewedAt: new Date(),
      reviewedBy: req.user._id,
    }
  );

  res.json({ success: true, message: `Approved ${ids.length} photographs` });
});

/**
 * DELETE /api/admin/photos/:id
 */
export const deletePhoto = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const idx = mockStore.memories.findIndex((m) => m._id === id);
    if (idx === -1) throw new ApiError(404, 'Photo not found');
    const [deleted] = mockStore.memories.splice(idx, 1);
    await deleteFromCloudinary(deleted.image.publicId);
    return res.json({ success: true, message: 'Photo deleted from archive' });
  }

  const memory = await Memory.findById(id);
  if (!memory) throw new ApiError(404, 'Photo not found');

  await deleteFromCloudinary(memory.image.publicId);
  await Memory.findByIdAndDelete(id);

  res.json({ success: true, message: 'Photo deleted from archive' });
});

/**
 * POST /api/admin/assets/couple-image
 * Live upload of Couple Photograph with Cloudinary & DB update
 */
export const updateCouplePhotograph = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please provide an image file');
  }

  // 1. Upload to Cloudinary
  const uploaded = await uploadToCloudinary(
    req.file.buffer,
    'wedding-platform/couple',
    req.file.originalname
  );

  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const previousPublicId = mockStore.wedding.coupleImage?.publicId;
    mockStore.wedding.coupleImage = {
      url: uploaded.secureUrl,
      publicId: uploaded.publicId,
      alt: 'Christeena & Jettin couple photograph',
      updatedAt: new Date(),
    };
    if (previousPublicId) {
      await deleteFromCloudinary(previousPublicId);
    }
    return res.json({
      success: true,
      message: 'Couple photograph updated successfully!',
      coupleImage: mockStore.wedding.coupleImage,
    });
  }

  const wedding = await Wedding.findOne();
  if (!wedding) throw new ApiError(404, 'Wedding document not found');

  const previousPublicId = wedding.coupleImage?.publicId;

  wedding.coupleImage = {
    url: uploaded.secureUrl,
    publicId: uploaded.publicId,
    alt: 'Christeena & Jettin couple photograph',
    updatedAt: new Date(),
  };

  await wedding.save();

  // Safely delete previous Cloudinary asset after successful DB update
  if (previousPublicId && previousPublicId !== uploaded.publicId) {
    await deleteFromCloudinary(previousPublicId);
  }

  res.json({
    success: true,
    message: 'Couple photograph updated successfully!',
    coupleImage: wedding.coupleImage,
  });
});

/**
 * POST /api/admin/assets/venue-image/:eventId
 */
export const updateVenuePhotograph = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  if (!req.file) {
    throw new ApiError(400, 'Please select a venue image file');
  }

  const uploaded = await uploadToCloudinary(
    req.file.buffer,
    'wedding-platform/venues',
    req.file.originalname
  );

  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const event = mockStore.events.find((e) => e._id === eventId);
    if (!event) throw new ApiError(404, 'Event not found');
    const prevPublicId = event.venueImage?.publicId;
    event.venueImage = {
      url: uploaded.secureUrl,
      publicId: uploaded.publicId,
      alt: `${event.venueName} photograph`,
      sourceNotes: 'Uploaded via admin portal',
    };
    if (prevPublicId) await deleteFromCloudinary(prevPublicId);
    return res.json({ success: true, message: 'Venue photograph updated!', event });
  }

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  const prevPublicId = event.venueImage?.publicId;

  event.venueImage = {
    url: uploaded.secureUrl,
    publicId: uploaded.publicId,
    alt: `${event.venueName} photograph`,
    sourceNotes: 'Uploaded via admin portal',
  };

  await event.save();

  if (prevPublicId && prevPublicId !== uploaded.publicId) {
    await deleteFromCloudinary(prevPublicId);
  }

  res.json({ success: true, message: 'Venue photograph updated!', event });
});

/**
 * GET /api/admin/settings
 */
export const getSettings = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    return res.json({
      success: true,
      wedding: mockStore.wedding,
      events: mockStore.events,
      quote: mockStore.quote,
    });
  }

  const wedding = await Wedding.findOne();
  const events = await Event.find().sort({ sortOrder: 1 });
  const quote = await Quote.findOne({ active: true });

  res.json({
    success: true,
    wedding,
    events,
    quote,
  });
});

/**
 * PUT /api/admin/settings
 * Edit wedding details, dates, venues, scripture quotes
 */
export const updateSettings = asyncHandler(async (req, res) => {
  const { weddingData, eventsData, quoteData } = req.body;
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    if (weddingData) {
      mockStore.wedding = { ...mockStore.wedding, ...weddingData };
    }
    if (eventsData && Array.isArray(eventsData)) {
      eventsData.forEach((updatedEv) => {
        const idx = mockStore.events.findIndex((e) => e._id === updatedEv._id);
        if (idx !== -1) {
          mockStore.events[idx] = { ...mockStore.events[idx], ...updatedEv };
        }
      });
    }
    if (quoteData) {
      mockStore.quote = { ...mockStore.quote, ...quoteData };
    }
    return res.json({
      success: true,
      message: 'Invitation settings saved successfully!',
      wedding: mockStore.wedding,
      events: mockStore.events,
      quote: mockStore.quote,
    });
  }

  let wedding = await Wedding.findOne();
  if (wedding && weddingData) {
    Object.assign(wedding, weddingData);
    await wedding.save();
  }

  if (eventsData && Array.isArray(eventsData)) {
    for (const ev of eventsData) {
      if (ev._id) {
        await Event.findByIdAndUpdate(ev._id, ev);
      }
    }
  }

  if (quoteData) {
    let quote = await Quote.findOne();
    if (quote) {
      Object.assign(quote, quoteData);
      await quote.save();
    }
  }

  res.json({
    success: true,
    message: 'Invitation settings saved successfully!',
  });
});

/**
 * POST /api/admin/assets/audio
 * Replace the wedding's shared background music track.
 */
export const updateWeddingAudio = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an audio file to upload');
  }

  const title = (req.body.title || req.file.originalname.replace(/\.[^.]+$/, '')).trim();
  if (!title || title.length > 120) {
    throw new ApiError(400, 'Track title must be between 1 and 120 characters');
  }

  const { isMockMode } = getDatabaseMode();
  const currentWedding = isMockMode ? mockStore.wedding : await Wedding.findOne();
  if (!currentWedding) throw new ApiError(404, 'Wedding document not found');

  const uploaded = await uploadAudioToCloudinary(
    req.file.buffer,
    'wedding-platform/audio',
    req.file.originalname,
    req.file.mimetype
  );
  const previousPublicId = currentWedding.audioTrack?.publicId;
  const audioTrack = {
    title,
    url: uploaded.secureUrl,
    publicId: uploaded.publicId,
  };

  currentWedding.audioTrack = audioTrack;
  if (!isMockMode) await currentWedding.save();

  if (previousPublicId && previousPublicId !== uploaded.publicId) {
    await deleteFromCloudinary(previousPublicId, 'video');
  }

  res.json({
    success: true,
    message: 'Wedding background music updated successfully',
    audioTrack,
  });
});

/**
 * GET /api/admin/guests
 */
export const getGuests = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    return res.json({ success: true, count: mockStore.guests.length, guests: mockStore.guests });
  }

  const guests = await Guest.find().sort({ createdAt: -1 });
  res.json({ success: true, count: guests.length, guests });
});

/**
 * POST /api/admin/guests
 */
export const createGuest = asyncHandler(async (req, res) => {
  const { username, displayName, passcode, tableNumber, maxUploads } = req.body;

  if (!username || !displayName || !passcode) {
    throw new ApiError(400, 'Username, display name, and passcode are required');
  }

  const { isMockMode } = getDatabaseMode();
  const rawPasscode = passcode;
  const passcodeHash = await bcrypt.hash(passcode, 10);
  const inviteToken = Math.random().toString(36).substring(2, 15);

  if (isMockMode) {
    const newGuest = {
      _id: `guest_${Date.now()}`,
      weddingId: mockStore.wedding._id,
      username: username.trim().toLowerCase(),
      displayName: displayName.trim(),
      role: 'guest',
      tableNumber: tableNumber || 'Main Table',
      maxUploads: maxUploads || 25,
      uploadCount: 0,
      invitationTokenPlain: inviteToken,
      isActive: true,
      createdAt: new Date(),
    };
    mockStore.guests.push(newGuest);
    return res.status(201).json({ success: true, message: 'Guest invitation created', guest: newGuest });
  }

  const wedding = await Wedding.findOne();
  const guest = await Guest.create({
    weddingId: wedding ? wedding._id : null,
    username: username.trim().toLowerCase(),
    displayName: displayName.trim(),
    passcodeHash,
    invitationTokenPlain: inviteToken,
    tableNumber: tableNumber || '',
    maxUploads: maxUploads || 25,
  });

  res.status(201).json({ success: true, message: 'Guest invitation created', guest });
});

/**
 * GET /api/admin/guests/:id/qr
 * Generates an invitation QR Code for the guest
 */
export const generateGuestQR = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMockMode } = getDatabaseMode();

  let guest = null;
  if (isMockMode) {
    guest = mockStore.guests.find((g) => g._id === id);
  } else {
    guest = await Guest.findById(id);
  }

  if (!guest) throw new ApiError(404, 'Guest not found');

  const invitationToken = jwt.sign(
    { id: guest._id, role: 'guest', purpose: 'guest-invitation' },
    ENV.JWT_SECRET,
    { expiresIn: '365d' }
  );
  const inviteUrl = new URL('/upload', ENV.FRONTEND_URL);
  inviteUrl.searchParams.set('invite', invitationToken);
  const inviteLink = inviteUrl.toString();
  const qrDataUrl = await QRCode.toDataURL(inviteLink, {
    margin: 2,
    color: {
      dark: '#38312B', // Espresso Charcoal
      light: '#FCF9F4', // Warm Alabaster
    },
  });

  res.json({
    success: true,
    inviteUrl: inviteLink,
    qrDataUrl,
    guest: {
      id: guest._id,
      username: guest.username,
      displayName: guest.displayName,
    },
  });
});
