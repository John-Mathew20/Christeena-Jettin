import React from 'react';
import { MapPin, CalendarPlus, ExternalLink, Clock, Heart } from 'lucide-react';
import { createGoogleCalendarUrl } from '../utils/calendar';

export default function SpecialDaysTimeline({ events = [] }) {
  const engagement = events.find((e) => e.type === 'engagement') || {
    title: 'The Sacred Engagement',
    startAt: '2026-11-29T18:00:00+05:30',
    venueName: 'Bhagat Shree Garden',
    venueAddress: 'Bhagat Shree Garden (Dewas Road / Pending Pune confirmation)',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bhagat+Shree+Garden',
    dressCode: 'Indian Traditional Festive',
  };

  const wedding = events.find((e) => e.type === 'wedding') || {
    title: 'The Holy Matrimony',
    startAt: '2027-01-24T15:00:00+05:30',
    endAt: '2027-01-24T17:00:00+05:30',
    venueName: 'St. George Orthodox Syrian Church, Akurdi',
    venueAddress: 'Dattawadi, Akurdi, Pimpri-Chinchwad, Pune 411035',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St.+George+Orthodox+Syrian+Church+Dattawadi+Akurdi+Pune+411035',
    dressCode: 'Formal / Traditional Elegance',
  };

  const reception = events.find((e) => e.type === 'reception') || {
    title: 'The Grand Gala Reception',
    startAt: '2027-01-24T18:00:00+05:30',
    venueName: 'The Grand Reception Pavilion',
    venueAddress: 'Akurdi, Pimpri-Chinchwad, Pune 411035',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St.+George+Orthodox+Syrian+Church+Dattawadi+Akurdi+Pune+411035',
    dressCode: 'Black Tie Optional / Evening Festive',
  };

  const daysList = [
    {
      label: 'ENGAGEMENT',
      dateDay: '29',
      dateMonth: 'NOVEMBER',
      dateYear: '2026',
      timeText: '6:00 PM Onwards',
      event: engagement,
      highlight: false,
    },
    {
      label: 'WEDDING CEREMONY',
      dateDay: '24',
      dateMonth: 'JANUARY',
      dateYear: '2027',
      timeText: '3:00 PM – 5:00 PM',
      event: wedding,
      highlight: true,
    },
    {
      label: 'GALA RECEPTION',
      dateDay: '24',
      dateMonth: 'JANUARY',
      dateYear: '2027',
      timeText: '6:00 PM – 11:00 PM',
      event: reception,
      highlight: false,
    },
  ];

  return (
    <section id="schedule" className="bg-surface-container-low border-t border-outline-variant/60 py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
            OUR SPECIAL DAYS
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
            The Celebration Schedule
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Mark your calendar to partake in our joy. Each celebration brings prayer, fellowship, and joyful memory.
          </p>
        </div>

        {/* 3 Major Events Timeline Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {daysList.map((item, idx) => {
            const calUrl = createGoogleCalendarUrl(item.event);
            return (
              <div
                key={idx}
                className={`bg-surface-container-lowest rounded p-6 sm:p-8 flex flex-col justify-between shadow-sm relative transition-all duration-300 hover:shadow-card ${
                  item.highlight
                    ? 'border-2 border-secondary/70 shadow-card md:scale-[1.03] z-10'
                    : 'border border-outline-variant/70'
                }`}
              >
                {item.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-surface px-4 py-1 rounded-full text-[10px] uppercase font-sans tracking-caps font-semibold">
                      HOLY MATRIMONY
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Event Type & Year Badge */}
                  <div className="flex justify-between items-center text-xs uppercase font-sans tracking-caps text-on-surface-variant pb-2 border-b border-outline-variant/30">
                    <span className="font-semibold text-secondary">{item.label}</span>
                    <span>{item.dateYear}</span>
                  </div>

                  {/* Big Date Display */}
                  <div className="text-center py-2">
                    <span className="font-serif text-5xl sm:text-6xl text-primary block leading-none font-normal">
                      {item.dateDay}
                    </span>
                    <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold block mt-1">
                      {item.dateMonth}
                    </span>
                    <div className="inline-flex items-center space-x-1.5 text-xs text-on-surface-variant mt-2 bg-surface-container-low px-3 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5 text-secondary" />
                      <span>{item.timeText}</span>
                    </div>
                  </div>

                  {/* Title & Venue */}
                  <div className="text-center pt-2">
                    <h3 className="font-serif text-lg sm:text-xl text-primary font-medium">
                      {item.event.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1.5 flex items-center justify-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                      <span className="line-clamp-1">{item.event.venueName}</span>
                    </p>
                    <p className="text-[11px] text-outline mt-0.5 line-clamp-1">
                      {item.event.venueAddress}
                    </p>
                  </div>
                </div>

                {/* Actions: Map & Google Calendar Buttons */}
                <div className="pt-6 mt-6 border-t border-outline-variant/40 flex flex-col space-y-2">
                  <a
                    href={calUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center space-x-2 bg-primary text-surface py-2.5 px-4 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-secondary" />
                    <span>Add to Calendar</span>
                  </a>
                  <a
                    href={item.event.googleMapsUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center space-x-1.5 border border-outline-variant bg-surface-container-lowest text-primary py-2 px-3 rounded text-xs uppercase tracking-caps hover:border-primary transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>View Location Map</span>
                    <ExternalLink className="w-3 h-3 text-outline" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
