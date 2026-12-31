import React from 'react';
import { MapPin, ExternalLink, Calendar, Heart } from 'lucide-react';

export default function PolaroidCollage({ coupleImage, featuredEvent }) {
  const coupleImgUrl =
    coupleImage?.url ||
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCZdvHkVjOTyNF6NO9THxTKLXqCWJGFJQMcZdUoRkYuoUSO2fubRFBSS9X0ojWevIJUCpavgfdITyGe_BkRxqbJXQH9RqguSAU-IbahIWZmEMx9PBD1WWUiAL1rFYboA1Moml-Xqg1Rxm3lx66MMp6mZq6_YsVB14izlWb4u-g7s8XquYPyoe9VGjaTWSqwzPHi4RD6ECDb50ACLMqx2l6_YEcYAZk7e_otZbIIkBTGJkBt-l_cOHKD';

  const venueImgUrl =
    featuredEvent?.venueImage?.url ||
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCNKa2pmsm1esK2IEjCue5ANgD8GvU0oMLtcHczkYw0RzLa48_gc-U5iZv1wxoXkMYmAjYeDSroq5SvffLYF6u4UJ6sQThw3Uemdjmo1a7TxCQKN-iqLc1_6noBTowQU5m8qoPjtSsC7TWKW66EzYXh2q-wYGi_1jtxFfUuULqt8N7vFrb-gLx47DIjRlWd7daocStm1LSasEDuxHWEThjrmvrdC32rqwCg9cRuk-yg7XQTw__swj7y';

  const venueName = featuredEvent?.venueName || 'Bhagat Shree Garden';
  const venueAddress = featuredEvent?.venueAddress || 'Pune, Maharashtra';
  const eventLabel =
    featuredEvent?.type === 'engagement'
      ? 'The Engagement'
      : featuredEvent?.type === 'reception'
      ? 'The Gala Reception'
      : 'The Holy Matrimony';

  const mapUrl = featuredEvent?.googleMapsUrl || 'https://maps.google.com';

  return (
    <div className="relative w-full max-w-5xl mx-auto py-8 sm:py-12 px-2">
      {/* Desktop Overlapping Polaroid Canvas */}
      <div className="hidden md:flex items-center justify-center relative min-h-[480px]">
        {/* POLAROID 2: Venue Photograph (Tilted Left) */}
        <div className="absolute left-[8%] lg:left-[12%] top-8 z-10 transform -rotate-6 hover:rotate-0 hover:z-30 hover:scale-105 transition-all duration-300">
          <div className="bg-surface-container-lowest p-3 pb-8 rounded-sm shadow-card border border-outline-variant/60 w-[240px] lg:w-[270px]">
            <div className="aspect-[4/5] bg-surface-container overflow-hidden rounded-sm relative">
              <img
                src={venueImgUrl}
                alt={venueName}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 bg-surface/90 backdrop-blur-sm text-[9px] uppercase tracking-caps font-semibold px-2 py-0.5 rounded text-primary border border-outline-variant/40">
                {eventLabel}
              </span>
            </div>
            <div className="pt-3 text-center">
              <p className="font-serif italic text-primary text-sm font-medium line-clamp-1">
                {venueName}
              </p>
              <p className="text-[10px] uppercase font-sans tracking-caps text-on-surface-variant mt-0.5">
                Ceremonial Grounds
              </p>
            </div>
          </div>
        </div>

        {/* POLAROID 1: Couple Photograph (Center, Largest, Highest prominence) */}
        <div className="relative z-20 transform rotate-1 hover:rotate-0 hover:scale-[1.02] transition-all duration-300">
          <div className="bg-surface-container-lowest p-4 pb-10 rounded-sm shadow-stationery border border-outline-variant/70 w-[320px] lg:w-[360px]">
            <div className="aspect-[4/5] bg-surface-container overflow-hidden rounded-sm relative group">
              <img
                src={coupleImgUrl}
                alt="Christeena & Jettin"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/50 via-transparent to-transparent opacity-60"></div>
              <div className="absolute bottom-3 left-3 right-3 text-center">
                <span className="inline-block bg-surface-container-lowest/95 backdrop-blur-sm text-primary text-[10px] uppercase font-sans tracking-caps px-3 py-1 border border-outline-variant shadow-sm rounded-sm">
                  Christeena &amp; Jettin
                </span>
              </div>
            </div>
            <div className="pt-4 text-center">
              <p className="font-serif text-lg text-primary font-normal">
                Forever Begins Here
              </p>
              <p className="text-xs font-serif italic text-secondary mt-0.5">
                #ChristeenaAndJettin2026
              </p>
            </div>
          </div>
        </div>

        {/* POLAROID 3: Venue Information Card (Tilted Right) */}
        <div className="absolute right-[8%] lg:left-[60%] top-16 z-10 transform rotate-4 hover:rotate-0 hover:z-30 hover:scale-105 transition-all duration-300">
          <div className="bg-surface-container-low p-5 rounded-sm shadow-card border border-outline-variant/70 w-[240px] lg:w-[270px]">
            <div className="flex items-center space-x-1.5 text-secondary mb-2">
              <MapPin className="w-4 h-4 text-secondary flex-shrink-0" />
              <span className="text-[10px] uppercase font-sans tracking-caps font-semibold">
                ACTIVE VENUE
              </span>
            </div>
            <h4 className="font-serif text-base text-primary font-medium leading-snug line-clamp-2">
              {venueName}
            </h4>
            <p className="text-xs text-on-surface-variant mt-2 leading-relaxed line-clamp-2">
              {venueAddress}
            </p>
            <div className="mt-4 pt-3 border-t border-outline-variant/60 flex items-center justify-between">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1 text-xs uppercase tracking-caps text-primary font-medium border-b border-primary pb-0.5 hover:text-secondary hover:border-secondary transition-colors"
              >
                <span>Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-[10px] italic text-outline">Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Stacked Layout (Clean vertical stack for <= 768px viewports) */}
      <div className="md:hidden flex flex-col items-center space-y-6">
        {/* Main Couple Polaroid */}
        <div className="w-full max-w-[320px] bg-surface-container-lowest p-3 pb-8 rounded-sm shadow-card border border-outline-variant/60">
          <div className="aspect-[4/5] bg-surface-container overflow-hidden rounded-sm relative">
            <img
              src={coupleImgUrl}
              alt="Christeena & Jettin"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="pt-3 text-center">
            <h3 className="font-serif text-lg text-primary">Christeena &amp; Jettin</h3>
            <p className="text-xs font-serif italic text-secondary">Forever Begins Here</p>
          </div>
        </div>

        {/* Featured Venue Polaroid */}
        <div className="w-full max-w-[280px] bg-surface-container-lowest p-3 pb-6 rounded-sm shadow-sm border border-outline-variant/60">
          <div className="aspect-[4/3] bg-surface-container overflow-hidden rounded-sm relative">
            <img
              src={venueImgUrl}
              alt={venueName}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-2 left-2 bg-surface/90 text-[9px] uppercase tracking-caps font-semibold px-2 py-0.5 rounded text-primary">
              {eventLabel}
            </span>
          </div>
          <div className="pt-3 text-center">
            <p className="font-serif text-sm text-primary font-medium">{venueName}</p>
          </div>
        </div>

        {/* Venue Information Card */}
        <div className="w-full max-w-[280px] bg-surface-container-low p-4 rounded-sm border border-outline-variant/70 text-center">
          <div className="flex items-center justify-center space-x-1.5 text-secondary mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase tracking-caps font-semibold">Location</span>
          </div>
          <h4 className="font-serif text-base text-primary font-medium">{venueName}</h4>
          <p className="text-xs text-on-surface-variant mt-1">{venueAddress}</p>
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-xs uppercase tracking-caps text-primary font-medium border-b border-primary pb-0.5 mt-3 hover:text-secondary"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
