/**
 * Generates an instant Google Calendar event link.
 *
 * @param {Object} event - Event model with title, startAt, endAt, venueName, venueAddress, description
 * @returns {string} Fully encoded Google Calendar URL
 */
export function createGoogleCalendarUrl(event) {
  if (!event || !event.startAt) return '#';

  const formatUtcDate = (dateString) => {
    const d = new Date(dateString);
    return d.toISOString().replace(/-|:|\.\d\d\d/g, '');
  };

  const startUtc = formatUtcDate(event.startAt);
  // Default end time to 3 hours later if not provided
  const endUtc = event.endAt
    ? formatUtcDate(event.endAt)
    : formatUtcDate(new Date(new Date(event.startAt).getTime() + 3 * 3600000));

  const title = encodeURIComponent(event.title || 'Christeena & Jettin Wedding Celebration');
  const details = encodeURIComponent(
    `${event.subtitle ? event.subtitle + '\n\n' : ''}${event.description || 'Celebrate with Christeena & Jettin'}\n\nDress Code: ${event.dressCode || 'Formal / Indian Festive'}`
  );
  const location = encodeURIComponent(`${event.venueName}, ${event.venueAddress || ''}`);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startUtc}/${endUtc}&details=${details}&location=${location}`;
}
