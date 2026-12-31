import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { createGoogleCalendarUrl } from '../utils/calendar';
import { MapPin, Calendar, Clock, ExternalLink, CalendarPlus, Church, Sparkles, Utensils } from 'lucide-react';

export default function Schedule() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await api.get('/events');
        if (res.data.success) {
          setEvents(res.data.events);
        }
      } catch (e) {
        console.warn('Events loading fallback', e);
      }
    }
    loadEvents();
  }, []);

  const engagement = events.find((e) => e.type === 'engagement') || {
    title: 'The Sacred Engagement & Ring Ceremony',
    subtitle: 'Exchange of vows, family ring ceremony, and evening dinner',
    startAt: '2026-11-29T18:00:00+05:30',
    venueName: 'Bhagat Shree Garden',
    venueAddress: 'Bhagat Shree Garden (Dewas Road / Pending Pune confirmation)',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bhagat+Shree+Garden',
    dressCode: 'Indian Traditional Festive / Semi-Formal',
    description: 'An evening of joy, song, prayer, and family blessings as Christeena and Jettin formally exchange rings.',
    venueImage: {
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNKa2pmsm1esK2IEjCue5ANgD8GvU0oMLtcHczkYw0RzLa48_gc-U5iZv1wxoXkMYmAjYeDSroq5SvffLYF6u4UJ6sQThw3Uemdjmo1a7TxCQKN-iqLc1_6noBTowQU5m8qoPjtSsC7TWKW66EzYXh2q-wYGi_1jtxFfUuULqt8N7vFrb-gLx47DIjRlWd7daocStm1LSasEDuxHWEThjrmvrdC32rqwCg9cRuk-yg7XQTw__swj7y',
    },
  };

  const wedding = events.find((e) => e.type === 'wedding') || {
    title: 'The Holy Matrimony & Nuptial Liturgy',
    subtitle: 'Solemn Orthodox Syrian crowning service and matrimony',
    startAt: '2027-01-24T15:00:00+05:30',
    endAt: '2027-01-24T17:00:00+05:30',
    venueName: 'St. George Orthodox Syrian Church, Akurdi, Pune',
    venueAddress: 'Dattawadi, Akurdi, Pimpri-Chinchwad, Pune 411035',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St.+George+Orthodox+Syrian+Church+Dattawadi+Akurdi+Pune+411035',
    dressCode: 'Modest Formal / Traditional Elegance',
    description: 'The sacred Orthodox Syrian wedding service with solemn vows, traditional choral hymns, and the holy crowning ceremony.',
    venueImage: {
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVB9eXfBv48boWqzJhSc4I1k9icLq5fpmQUKbJnhamqS_SWgTjl4xRnZpEaxsO1A_nPinwDqhywwrpi4jduYQpS1qD1SAlNhjH2XdHWdEb2eUSUBwIIpj-bqYEIOnciJ-IThryK20avgWK68_9nvCrMK6nm4JnFeUbnEsaAVsgqjeYwLfLbi80IQS6t9UxKOQAIkAz0O6vKGC0KnW75mVOlGiIlTfp4T2Z9fZEHZKmABsor4wKBnKf',
    },
  };

  const reception = events.find((e) => e.type === 'reception') || {
    title: 'The Grand Gala Reception & Banquet',
    subtitle: 'Cocktails, wedding cake, orchestral music, and dinner',
    startAt: '2027-01-24T18:00:00+05:30',
    endAt: '2027-01-24T23:00:00+05:30',
    venueName: 'The Grand St. George Reception Pavilion',
    venueAddress: 'Akurdi, Pimpri-Chinchwad, Pune 411035',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St.+George+Orthodox+Syrian+Church+Dattawadi+Akurdi+Pune+411035',
    dressCode: 'Black Tie Optional / Evening Festive Silk',
    description: 'Dinner, wedding cake cutting, musical performances, and celebration with family and friends.',
    venueImage: {
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD9XVxwhe59Z0nJ-Y2pFBgWNd6NBb1v63AtDNmKEa1v85PD7UsPj6Jw7xXjRBWMazHVD0vvEoPrv9nkb3tV4r0bwNGt2fn9UJ93lXGUuB611IkO_tsTyFmiDSXEtbdbMCN9IBsz9QmC3-qwpYuK_uaBAFb7rSXknMM-kQj5oxZJfjwnNjo3LGY826lsl3lDZPgi6Mnz0J0PVFNVKhFbb21I6feENslioCa74lHOtma7Mhw7jZT_dSRz',
    },
  };

  const allScheduleItems = [
    { ...engagement, icon: Sparkles, dateLabel: 'Sunday, November 29, 2026', timeLabel: '6:00 PM Onwards' },
    { ...wedding, icon: Church, dateLabel: 'Sunday, January 24, 2027', timeLabel: '3:00 PM – 5:00 PM', highlight: true },
    { ...reception, icon: Utensils, dateLabel: 'Sunday, January 24, 2027', timeLabel: '6:00 PM – 11:00 PM' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
          THE CELEBRATION ITINERARY
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-primary font-normal">
          Schedule of Celebrations
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Detailed schedule, verified venue locations, dress recommendations, and calendar synchronizations.
        </p>
      </div>

      {/* Event Cards */}
      <div className="space-y-8">
        {allScheduleItems.map((item, idx) => {
          const calUrl = createGoogleCalendarUrl(item);
          const Icon = item.icon;

          return (
            <div
              key={idx}
              className={`bg-surface-container-lowest rounded-lg border overflow-hidden shadow-card grid grid-cols-1 md:grid-cols-12 gap-0 transition-all ${
                item.highlight ? 'border-2 border-secondary/70' : 'border-outline-variant/70'
              }`}
            >
              {/* Image side */}
              <div className="md:col-span-5 relative bg-surface-container min-h-[240px] md:min-h-full">
                <img
                  src={item.venueImage?.url}
                  alt={item.venueName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-sm px-3 py-1 rounded text-[10px] uppercase tracking-caps font-semibold text-primary border border-outline-variant/40 flex items-center space-x-1.5">
                  <Icon className="w-3.5 h-3.5 text-secondary" />
                  <span>{item.type.toUpperCase()}</span>
                </div>
              </div>

              {/* Information side */}
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-caps text-secondary font-semibold border-b border-outline-variant/40 pb-2">
                    <span className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{item.dateLabel}</span>
                    </span>
                    <span className="flex items-center space-x-1.5 text-primary">
                      <Clock className="w-3.5 h-3.5 text-secondary" />
                      <span>{item.timeLabel}</span>
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl text-primary font-medium">
                    {item.title}
                  </h3>

                  <p className="text-xs italic text-secondary font-serif">
                    {item.subtitle}
                  </p>

                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {item.description}
                  </p>

                  <div className="pt-2 space-y-1.5 text-xs text-on-surface-variant">
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-4 h-4 text-secondary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-primary">{item.venueName}</p>
                        <p className="text-[11px] text-outline">{item.venueAddress}</p>
                      </div>
                    </div>
                    <div className="pl-6 text-[11px]">
                      <span className="font-semibold text-primary">Dress Code: </span>
                      <span>{item.dressCode}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-outline-variant/40 flex flex-wrap items-center gap-3">
                  <a
                    href={calUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 bg-primary text-surface px-5 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-secondary" />
                    <span>Add to Calendar</span>
                  </a>
                  <a
                    href={item.googleMapsUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 border border-outline px-4 py-2.5 rounded text-xs uppercase tracking-caps text-primary hover:border-primary transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3 h-3 text-outline" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
