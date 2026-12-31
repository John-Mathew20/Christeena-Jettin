import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
      default: 'Above all, love each other deeply, because love covers over a multitude of sins.',
    },
    verse: {
      type: String,
      required: true,
      default: '1 Peter 4:8',
    },
    reference: {
      type: String,
      default: 'Holy Scripture',
    },
    secondaryText: {
      type: String,
      default: 'I have found the one whom my soul loves.',
    },
    secondaryVerse: {
      type: String,
      default: 'Song of Solomon 3:4',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Quote = mongoose.model('Quote', quoteSchema);
