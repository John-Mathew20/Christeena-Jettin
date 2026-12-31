import mongoose from 'mongoose';

const weddingSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    couple: {
      brideName: { type: String, required: true, default: 'Christeena' },
      groomName: { type: String, required: true, default: 'Jettin' },
      initials: { type: String, required: true, default: 'C & J' },
      hashtag: { type: String, default: '#ChristeenaAndJettin2026' },
    },
    title: {
      type: String,
      default: 'Christeena & Jettin — Wedding Celebration & Heirloom Portal',
    },
    subtitle: {
      type: String,
      default: 'Request the honour of your presence to celebrate their sacred covenant and matrimony',
    },
    timezone: {
      type: String,
      required: true,
      default: 'Asia/Kolkata',
    },
    heroImage: {
      url: { type: String, default: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCZdvHkVjOTyNF6NO9THxTKLXqCWJGFJQMcZdUoRkYuoUSO2fubRFBSS9X0ojWevIJUCpavgfdITyGe_BkRxqbJXQH9RqguSAU-IbahIWZmEMx9PBD1WWUiAL1rFYboA1Moml-Xqg1Rxm3lx66MMp6mZq6_YsVB14izlWb4u-g7s8XquYPyoe9VGjaTWSqwzPHi4RD6ECDb50ACLMqx2l6_YEcYAZk7e_otZbIIkBTGJkBt-l_cOHKD' },
      publicId: { type: String, default: 'default_hero_image' },
      alt: { type: String, default: 'Christeena & Jettin editorial portrait' },
      focalX: { type: Number, default: 50 },
      focalY: { type: Number, default: 50 },
    },
    coupleImage: {
      url: { type: String, default: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCZdvHkVjOTyNF6NO9THxTKLXqCWJGFJQMcZdUoRkYuoUSO2fubRFBSS9X0ojWevIJUCpavgfdITyGe_BkRxqbJXQH9RqguSAU-IbahIWZmEMx9PBD1WWUiAL1rFYboA1Moml-Xqg1Rxm3lx66MMp6mZq6_YsVB14izlWb4u-g7s8XquYPyoe9VGjaTWSqwzPHi4RD6ECDb50ACLMqx2l6_YEcYAZk7e_otZbIIkBTGJkBt-l_cOHKD' },
      publicId: { type: String, default: 'default_couple_image' },
      alt: { type: String, default: 'Couple photograph' },
      updatedAt: { type: Date, default: Date.now },
    },
    storyMilestones: [
      {
        order: { type: Number, default: 1 },
        title: { type: String, required: true },
        dateText: { type: String, default: 'Summer 2022' },
        story: { type: String, required: true },
        imageUrl: { type: String, default: '' },
      },
    ],
    contactInformation: {
      email: { type: String, default: 'concierge@christeena-jettin.wedding' },
      phone: { type: String, default: '+91 98765 43210' },
      conciergeName: { type: String, default: 'Nuptial Concierge' },
    },
    dressCode: {
      type: String,
      default: 'Formal / Elegant Indian Festive & Western Semi-Formal',
    },
    giftAddress: {
      name: { type: String, default: 'Christeena & Jettin' },
      line1: { type: String, default: 'Dattawadi, Akurdi' },
      city: { type: String, default: 'Pune' },
      state: { type: String, default: 'Maharashtra' },
      postalCode: { type: String, default: '411035' },
      country: { type: String, default: 'India' },
      note: { type: String, default: 'Your warm presence and blessings are our greatest gift.' },
    },
    audioTrack: {
      title: { type: String, default: 'A Thousand Years (Instrumental Acoustic)' },
      url: { type: String, default: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c8907869fb.mp3?filename=romantic-wedding-piano-112191.mp3' },
      publicId: { type: String, default: '' },
    },
    postWeddingMessage: {
      type: String,
      default: 'Today we celebrate forever ♡',
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Wedding = mongoose.model('Wedding', weddingSchema);
