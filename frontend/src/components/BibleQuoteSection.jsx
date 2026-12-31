import React from 'react';
import { Heart } from 'lucide-react';

export default function BibleQuoteSection({ quote }) {
  const primaryText =
    quote?.text ||
    '“Above all, love each other deeply, because love covers over a multitude of sins.”';
  const primaryVerse = quote?.verse || '— 1 Peter 4:8';

  const secondaryText =
    quote?.secondaryText ||
    '“I have found the one whom my soul loves.”';
  const secondaryVerse = quote?.secondaryVerse || '— Song of Solomon 3:4';

  return (
    <section id="scripture" className="max-w-4xl mx-auto px-6 py-20 text-center">
      <div className="flex flex-col items-center space-y-6">
        {/* Wax Seal / Monogram Emblem */}
        <div className="flex flex-col items-center space-y-0.5">
          <span className="font-serif italic font-bold text-primary text-2xl tracking-tight">
            C &amp; J
          </span>
          <span className="text-[9px] uppercase tracking-caps text-secondary font-semibold">
            2026
          </span>
        </div>

        {/* Botanical Divider */}
        <div className="flex items-center space-x-3 text-secondary my-1">
          <span className="w-12 h-px bg-outline-variant"></span>
          <Heart className="w-3.5 h-3.5 fill-secondary text-secondary" />
          <span className="w-12 h-px bg-outline-variant"></span>
        </div>

        {/* Primary Scripture */}
        <div className="space-y-3 max-w-2xl">
          <blockquote className="font-serif text-2xl sm:text-3xl italic text-primary leading-relaxed font-normal">
            {primaryText}
          </blockquote>
          <p className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
            {primaryVerse}
          </p>
        </div>

        <div className="w-10 h-px bg-outline-variant/60 my-2"></div>

        {/* Secondary Scripture */}
        <div className="space-y-2 max-w-xl">
          <blockquote className="font-serif text-xl sm:text-2xl italic text-on-surface-variant leading-relaxed">
            {secondaryText}
          </blockquote>
          <p className="text-xs uppercase font-sans tracking-caps text-secondary font-medium">
            {secondaryVerse}
          </p>
        </div>

        {/* Sign-off Line */}
        <div className="pt-4 text-xs uppercase font-sans tracking-[0.25em] text-outline font-medium">
          Christeena &amp; Jettin • #ChristeenaAndJettin2026
        </div>
      </div>
    </section>
  );
}
