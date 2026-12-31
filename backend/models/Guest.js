import mongoose from 'mongoose';

const guestSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    passcodeHash: {
      type: String,
      required: true,
      select: false,
    },
    invitationTokenHash: {
      type: String,
      select: false,
    },
    invitationTokenPlain: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      default: 'guest',
      enum: ['guest'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    maxUploads: {
      type: Number,
      default: 25,
    },
    uploadCount: {
      type: Number,
      default: 0,
    },
    tableNumber: {
      type: String,
      default: '',
    },
    lastLoginAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

guestSchema.index({ weddingId: 1, username: 1 }, { unique: true });

export const Guest = mongoose.model('Guest', guestSchema);
