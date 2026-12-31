import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { Memory } from '../models/Memory.js';
import { Wedding } from '../models/Wedding.js';
import { Guest } from '../models/Guest.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../middleware/uploadMiddleware.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

const ALLOWED_EVENT_TYPES = new Set(['engagement', 'reception', 'wedding', 'candids', 'other']);

/**
 * POST /api/memories/upload
 * Authenticated guest uploads an image
 */
export const uploadMemory = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, 'Please sign in with your invitation QR code or guest passcode to upload photos');
  }

  if (!req.file || !req.file.buffer || req.file.size === 0) {
    throw new ApiError(400, 'Please select a valid photo to upload');
  }

  const { eventType, caption } = req.body;
  const normalizedEventType = (eventType || 'wedding').trim().toLowerCase();
  if (!ALLOWED_EVENT_TYPES.has(normalizedEventType)) {
    throw new ApiError(400, 'Invalid event category selected');
  }

  const trimmedCaption = (caption || '').trim();
  if (trimmedCaption.length > 500) {
    throw new ApiError(400, 'Caption must be 500 characters or fewer');
  }

  const { isMockMode } = getDatabaseMode();

  // Enforce per-guest upload quota
  const maxUploads = req.user.maxUploads ?? 25;
  const currentCount = req.user.uploadCount ?? 0;
  if (currentCount >= maxUploads) {
    throw new ApiError(403, `Upload limit reached (${maxUploads} photos maximum for this invitation)`);
  }

  // 1. Upload to Cloudinary / storage
  const cloudinaryData = await uploadToCloudinary(
    req.file.buffer,
    'wedding-platform/guest-memories',
    req.file.originalname
  );

  let weddingId = null;

  if (isMockMode) {
    weddingId = mockStore.wedding._id;
  } else {
    const wedding = await Wedding.findOne();
    weddingId = wedding ? wedding._id : null;
  }

  const newMemoryData = {
    weddingId,
    guestId: req.user._id,
    uploader: {
      name: req.user.displayName || req.user.name || 'Honored Guest',
      email: '',
      tableNumber: req.user.tableNumber || '',
    },
    image: {
      publicId: cloudinaryData.publicId,
      secureUrl: cloudinaryData.secureUrl,
      thumbnailUrl: cloudinaryData.thumbnailUrl,
      width: cloudinaryData.width,
      height: cloudinaryData.height,
      format: cloudinaryData.format,
      size: cloudinaryData.bytes,
      originalFileName: cloudinaryData.originalFileName,
    },
    eventType: normalizedEventType,
    caption: trimmedCaption,
    status: 'pending', // Pending moderation by default
    isVisible: false,
    likeCount: 0,
  };

  let savedMemory = null;

  if (isMockMode) {
    savedMemory = {
      _id: `mem_mock_${Date.now()}`,
      ...newMemoryData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockStore.memories.unshift(savedMemory);
    const guestRecord = mockStore.guests.find((g) => g._id === req.user._id);
    if (guestRecord) {
      guestRecord.uploadCount = (guestRecord.uploadCount || 0) + 1;
    }
  } else {
    savedMemory = await Memory.create(newMemoryData);
    await Guest.findByIdAndUpdate(req.user._id, { $inc: { uploadCount: 1 } });
  }

  res.status(201).json({
    success: true,
    message: 'Your memory has been received with love! It will appear in the gallery after concierge review.',
    memory: savedMemory,
  });
});

/**
 * GET /api/memories/approved
 * Returns all approved memories for the public gallery & carousel
 */
export const getApprovedMemories = asyncHandler(async (req, res) => {
  const { eventType } = req.query;
  const { isMockMode } = getDatabaseMode();

  let memories = [];

  if (isMockMode) {
    memories = mockStore.memories.filter((m) => m.status === 'approved');
    if (eventType && eventType !== 'all') {
      memories = memories.filter((m) => m.eventType === eventType);
    }
  } else {
    const query = { status: 'approved' };
    if (eventType && eventType !== 'all') {
      query.eventType = eventType;
    }
    memories = await Memory.find(query).sort({ createdAt: -1 });
  }

  res.json({
    success: true,
    count: memories.length,
    memories,
  });
});

/**
 * POST /api/memories/:id/like
 * Increment or decrement like count
 */
export const toggleLikeMemory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMockMode } = getDatabaseMode();

  let memory = null;
  if (isMockMode) {
    memory = mockStore.memories.find((m) => m._id === id);
    if (!memory) throw new ApiError(404, 'Memory not found');
    memory.likeCount = (memory.likeCount || 0) + 1;
  } else {
    memory = await Memory.findByIdAndUpdate(id, { $inc: { likeCount: 1 } }, { new: true });
    if (!memory) throw new ApiError(404, 'Memory not found');
  }

  res.json({
    success: true,
    likeCount: memory.likeCount,
  });
});

/**
 * GET /api/memories/mine
 * Authenticated guest views their own uploads
 */
export const getMyUploads = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, 'Please log in to view your uploads');
  }

  const { isMockMode } = getDatabaseMode();
  let memories = [];

  if (isMockMode) {
    memories = mockStore.memories.filter(
      (m) =>
        m.guestId === req.user._id ||
        (m.uploader && m.uploader.name === req.user.displayName)
    );
  } else {
    memories = await Memory.find({ guestId: req.user._id }).sort({ createdAt: -1 });
  }

  res.json({
    success: true,
    memories,
  });
});

/**
 * DELETE /api/memories/:id
 * Guest deletes their own upload
 */
export const deleteMyUpload = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!req.user) {
    throw new ApiError(401, 'Authentication required');
  }

  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    const idx = mockStore.memories.findIndex((m) => m._id === id);
    if (idx === -1) throw new ApiError(404, 'Memory not found');
    const target = mockStore.memories[idx];
    if (String(target.guestId) !== String(req.user._id) && req.authRole !== 'admin') {
      throw new ApiError(403, 'You are not authorized to delete this photograph');
    }
    const [deleted] = mockStore.memories.splice(idx, 1);
    await deleteFromCloudinary(deleted.image.publicId);
    const guestRecord = mockStore.guests.find((g) => g._id === deleted.guestId);
    if (guestRecord && guestRecord.uploadCount > 0) {
      guestRecord.uploadCount -= 1;
    }
  } else {
    const memory = await Memory.findById(id);
    if (!memory) throw new ApiError(404, 'Memory not found');

    // Ownership check
    if (String(memory.guestId) !== String(req.user._id) && req.authRole !== 'admin') {
      throw new ApiError(403, 'You are not authorized to delete this photograph');
    }

    await deleteFromCloudinary(memory.image.publicId);
    await Memory.findByIdAndDelete(id);
    if (memory.guestId) {
      await Guest.findOneAndUpdate(
        { _id: memory.guestId, uploadCount: { $gt: 0 } },
        { $inc: { uploadCount: -1 } }
      );
    }
  }

  res.json({
    success: true,
    message: 'Memory removed successfully',
  });
});
