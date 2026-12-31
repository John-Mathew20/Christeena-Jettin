import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['engagement', 'reception', 'wedding', 'custom'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      default: '',
    },
    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    venueName: {
      type: String,
      required: true,
    },
    venueAddress: {
      type: String,
      required: true,
    },
    googleMapsUrl: {
      type: String,
      required: true,
    },
    venueImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      alt: { type: String, default: 'Venue photograph' },
      sourceNotes: { type: String, default: '' },
    },
    dressCode: {
      type: String,
      default: 'Smart Casual / Festive',
    },
    description: {
      type: String,
      default: '',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    calendarEnabled: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ weddingId: 1, type: 1 });
eventSchema.index({ weddingId: 1, startAt: 1 });

export const Event = mongoose.model('Event', eventSchema);
