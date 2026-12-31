import { test, describe } from 'node:test';
import assert from 'node:assert';
import { computeCountdownState } from '../controllers/eventController.js';

describe('Countdown & Event State Logic (Asia/Kolkata)', () => {
  const mockEvents = [
    {
      type: 'engagement',
      title: 'The Engagement',
      startAt: new Date('2026-11-29T18:00:00+05:30'),
      endAt: new Date('2026-11-29T22:30:00+05:30'),
      venueName: 'Bhagat Shree Garden',
    },
    {
      type: 'wedding',
      title: 'The Holy Matrimony',
      startAt: new Date('2027-01-24T15:00:00+05:30'),
      endAt: new Date('2027-01-24T17:00:00+05:30'),
      venueName: 'St. George Orthodox Syrian Church, Akurdi',
    },
  ];

  test('1. Before Nov 29, 2026 6:00 PM: active event is Engagement with countdown', () => {
    const testDate = new Date('2026-10-15T12:00:00+05:30');
    const result = computeCountdownState(mockEvents, testDate);

    assert.strictEqual(result.state, 'before_engagement');
    assert.strictEqual(result.featuredEvent.venueName, 'Bhagat Shree Garden');
    assert.strictEqual(result.countdownTitle, 'Counting down to our engagement');
    assert.strictEqual(result.isEventActive, false);
    assert.ok(result.targetDate);
  });

  test('2. Between Engagement end and Wedding start: active event switches to Wedding', () => {
    const testDate = new Date('2026-12-05T12:00:00+05:30');
    const result = computeCountdownState(mockEvents, testDate);

    assert.strictEqual(result.state, 'before_wedding');
    assert.strictEqual(result.featuredEvent.venueName, 'St. George Orthodox Syrian Church, Akurdi');
    assert.strictEqual(result.countdownTitle, 'The next chapter begins');
    assert.strictEqual(result.isEventActive, false);
  });

  test('3. During Wedding window (Jan 24, 2027 3:00 PM to 5:00 PM): exact status text "Today is the Date"', () => {
    const testDate = new Date('2027-01-24T16:00:00+05:30');
    const result = computeCountdownState(mockEvents, testDate);

    assert.strictEqual(result.state, 'during_wedding');
    assert.strictEqual(result.statusText, 'Today is the Date');
    assert.strictEqual(result.countdownTitle, 'Today is the Date');
    assert.strictEqual(result.isEventActive, true);
    assert.strictEqual(result.targetDate, null); // No negative countdown
  });

  test('4. After Wedding window: status text is "Today is the Date" (no negative countdown)', () => {
    const testDate = new Date('2027-01-25T10:00:00+05:30');
    const result = computeCountdownState(mockEvents, testDate);

    assert.strictEqual(result.state, 'post_wedding');
    assert.strictEqual(result.statusText, 'Today is the Date');
    assert.strictEqual(result.targetDate, null);
  });
});
