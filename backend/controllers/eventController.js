import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { Event } from '../models/Event.js';
import { getDatabaseMode } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

/**
 * Computes event countdown state based on Asia/Kolkata time
 */
export function computeCountdownState(events, now = new Date()) {
  const engagement = events.find((e) => e.type === 'engagement');
  const wedding = events.find((e) => e.type === 'wedding');

  if (!engagement || !wedding) {
    return {
      statusText: 'Until We Celebrate',
      featuredEvent: events[0] || null,
      targetDate: null,
      state: 'unknown',
    };
  }

  const engStart = new Date(engagement.startAt).getTime();
  const wedStart = new Date(wedding.startAt).getTime();
  const wedEnd = new Date(wedding.endAt).getTime();
  const current = new Date(now).getTime();

  // Rule 1: Before 29 November 2026 at 6:00 PM: countdown to engagement
  if (current < engStart) {
    return {
      state: 'before_engagement',
      featuredEvent: engagement,
      targetDate: engagement.startAt,
      countdownTitle: 'Counting down to our engagement',
      statusText: 'Until We Celebrate',
      isEventActive: false,
    };
  }

  // Rule 2: After engagement start and before 24 January 2027 at 3:00 PM: countdown to wedding
  if (current >= engStart && current < wedStart) {
    return {
      state: 'before_wedding',
      featuredEvent: wedding,
      targetDate: wedding.startAt,
      countdownTitle: 'The next chapter begins',
      statusText: 'Counting the Days to Holy Matrimony',
      isEventActive: false,
    };
  }

  // Rule 3: During wedding window (Jan 24, 2027 3:00 PM to 5:00 PM): "Today is the Date"
  if (current >= wedStart && current <= wedEnd) {
    return {
      state: 'during_wedding',
      featuredEvent: wedding,
      targetDate: null,
      countdownTitle: 'Today is the Date',
      statusText: 'Today is the Date',
      isEventActive: true,
    };
  }

  // Rule 4: After wedding window: "Today is the Date"
  return {
    state: 'post_wedding',
    featuredEvent: wedding,
    targetDate: null,
    countdownTitle: 'Today is the Date',
    statusText: 'Today is the Date',
    isEventActive: false,
  };
}

/**
 * GET /api/events
 */
export const getEvents = asyncHandler(async (req, res) => {
  const { isMockMode } = getDatabaseMode();
  let events = [];

  if (isMockMode) {
    events = mockStore.events;
  } else {
    events = await Event.find({ isActive: true }).sort({ sortOrder: 1, startAt: 1 });
  }

  const countdownState = computeCountdownState(events);

  res.json({
    success: true,
    events,
    countdownState,
  });
});
