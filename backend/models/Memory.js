import mongoose from 'mongoose';

const memorySchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    guestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Guest',
      default: null,
      index: true,
    },
    uploader: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      tableNumber: { type: String, default: '' },
    },
    image: {
      publicId: { type: String, required: true },
      secureUrl: { type: String, required: true },
      thumbnailUrl: { type: String, default: '' },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 },
      format: { type: String, default: 'jpg' },
      size: { type: Number, default: 0 },
      originalFileName: { type: String, default: '' },
    },
    eventType: {
      type: String,
      enum: ['engagement', 'welcome', 'wedding', 'reception', 'candids', 'other'],
      default: 'wedding',
    },
    caption: {
      type: String,
      default: '',
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    likeCount: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

memorySchema.index({ weddingId: 1, status: 1, createdAt: -1 });

export const Memory = mongoose.model('Memory', memorySchema);
