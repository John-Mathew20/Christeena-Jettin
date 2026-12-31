import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import PolaroidCollage from '../components/PolaroidCollage';
import CountdownSection from '../components/CountdownSection';
import BibleQuoteSection from '../components/BibleQuoteSection';
import SpecialDaysTimeline from '../components/SpecialDaysTimeline';
import MemoriesUploadSection from '../components/MemoriesUploadSection';
import { createGoogleCalendarUrl } from '../utils/calendar';
import { Calendar, CalendarPlus, Heart, Church, MapPin } from 'lucide-react';

export default function Home() {
  const location = useLocation();
  const [data, setData] = useState({
    wedding: null,
    events: [],
    quote: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWedding() {
      try {
        const res = await api.get('/weddings/christeena-jettin');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.warn('Using local fallback state', err);
      } finally {
        setLoading(false);
      }
    }
    fetchWedding();
  }, []);

  // Handle scroll-to when navigated from another page (e.g. Save The Date button)
  useEffect(() => {
    if (!loading && location.state?.scrollTo) {
      const elem = document.getElementById(location.state.scrollTo);
      if (elem) {
        setTimeout(() => elem.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [loading, location.state]);

  const engagement = data.events.find((e) => e.type === 'engagement') || {
    title: 'The Sacred Engagement',
    startAt: '2026-11-29T18:00:00+05:30',
    venueName: 'Bhagat Shree Garden',
    venueAddress: 'Bhagat Shree Garden (Dewas Road / Pending Pune confirmation)',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bhagat+Shree+Garden',
    dressCode: 'Indian Traditional Festive',
  };

  const wedding = data.events.find((e) => e.type === 'wedding') || {
    title: 'The Holy Matrimony',
    startAt: '2027-01-24T15:00:00+05:30',
    endAt: '2027-01-24T17:00:00+05:30',
    venueName: 'St. George Orthodox Syrian Church, Akurdi, Pune',
    venueAddress: 'Dattawadi, Akurdi, Pimpri-Chinchwad, Pune 411035',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=St.+George+Orthodox+Syrian+Church+Dattawadi+Akurdi+Pune+411035',
    dressCode: 'Formal / Traditional Elegance',
  };

  const engCalUrl = createGoogleCalendarUrl(engagement);
  const wedCalUrl = createGoogleCalendarUrl(wedding);

  return (
    <main className="relative" id="home">
      {/* 1. SAVE THE DATE & POLAROID COLLAGE HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-12 sm:pt-16 pb-16">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-8">
          <div className="inline-flex items-center space-x-3">
            <span className="w-8 h-px bg-outline-variant"></span>
            <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
              SAVE THE DATE
            </span>
            <span className="w-8 h-px bg-outline-variant"></span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-primary font-normal leading-tight">
            Christeena <span className="italic text-secondary font-light">&amp;</span> Jettin
          </h1>

          <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Request the honour of your presence to celebrate their sacred covenant and matrimony amidst the storied traditions and blessed union of two families.
          </p>

          {/* Key Dates Highlights */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs uppercase tracking-caps font-medium text-on-surface-variant">
            <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-surface-container-low border border-outline-variant/60 rounded">
              <Heart className="w-3.5 h-3.5 text-secondary fill-secondary" />
              <span className="font-semibold text-primary">Engagement:</span>
              <span>29 November 2026 • 6:00 PM</span>
            </span>
            <span className="hidden sm:inline text-outline-variant">•</span>
            <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-surface-container-low border border-outline-variant/60 rounded">
              <Church className="w-3.5 h-3.5 text-secondary" />
              <span className="font-semibold text-primary">Wedding:</span>
              <span>24 January 2027 • 3:00 PM</span>
            </span>
          </div>
        </div>

        {/* 3-Element Polaroid Collage (Couple, Venue, Venue Card) */}
        <PolaroidCollage
          coupleImage={data.wedding?.coupleImage}
          featuredEvent={engagement}
        />

        {/* Calendar Integration CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href={engCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2.5 bg-primary text-surface px-6 py-3 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
          >
            <Calendar className="w-4 h-4 text-secondary" />
            <span>Add Engagement to Calendar</span>
          </a>
          <a
            href={wedCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2.5 bg-surface-container-lowest border border-outline text-primary px-6 py-3 rounded text-xs uppercase tracking-caps font-medium hover:border-primary transition-colors shadow-sm"
          >
            <CalendarPlus className="w-4 h-4 text-secondary" />
            <span>Add Wedding to Calendar</span>
          </a>
        </div>
      </section>

      {/* 2. DYNAMIC COUNTDOWN SECTION */}
      <CountdownSection events={data.events} />

      {/* 3. SCRIPTURE QUOTE SECTION */}
      <BibleQuoteSection quote={data.quote} />

      {/* 4. ACTUAL DATES SECTION */}
      <SpecialDaysTimeline events={data.events} />

      {/* 5. MEMORIES UPLOAD SECTION */}
      <MemoriesUploadSection />
    </main>
  );
}
