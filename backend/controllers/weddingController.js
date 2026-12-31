import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { Wedding } from '../models/Wedding.js';
import { Event } from '../models/Event.js';
import { Quote } from '../models/Quote.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

/**
 * GET /api/weddings/:slug
 * Fetches the public wedding document, active events, and active scripture quote
 */
export const getWeddingBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { isMockMode } = getDatabaseMode();

  if (isMockMode) {
    if (slug !== 'christeena-jettin' && slug !== 'default') {
      // Return default christeena-jettin wedding
    }
    return res.json({
      success: true,
      wedding: mockStore.wedding,
      events: mockStore.events,
      quote: mockStore.quote,
    });
  }

  let wedding = await Wedding.findOne({ slug: slug.toLowerCase() });
  if (!wedding) {
    wedding = await Wedding.findOne();
  }

  if (!wedding) {
    throw new ApiError(404, 'Wedding celebration not found');
  }

  const events = await Event.find({ weddingId: wedding._id, isActive: true }).sort({ sortOrder: 1, startAt: 1 });
  const quote = await Quote.findOne({ weddingId: wedding._id, active: true });

  res.json({
    success: true,
    wedding,
    events,
    quote: quote || mockStore.quote,
  });
});
