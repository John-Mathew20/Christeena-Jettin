import React from 'react';
import { useCountdown } from '../hooks/useCountdown';

export default function CountdownSection({ events = [] }) {
  const {
    days,
    hours,
    minutes,
    seconds,
    state,
    statusText,
    countdownTitle,
    activeTab,
    setActiveTab,
    isToday,
    engagement,
    wedding,
  } = useCountdown(events);

  return (
    <section id="countdown" className="bg-surface-container-low border-y border-outline-variant/60 py-16 sm:py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div>
          <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold block mb-2">
            THE COUNTDOWN
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-primary italic font-normal">
            {countdownTitle}
          </h2>
          <p className="text-xs uppercase font-sans tracking-caps text-on-surface-variant mt-1">
            {statusText}
          </p>
        </div>

        {/* Interactive Event Toggle Tabs */}
        <div className="inline-flex p-1 bg-surface-container border border-outline-variant/70 rounded-full max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('engagement')}
            className={`px-4 sm:px-6 py-2 rounded-full text-xs uppercase tracking-caps font-medium transition-all duration-300 ${
              activeTab === 'engagement' || (activeTab === 'auto' && state === 'before_engagement')
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Engagement (Nov 29, 2026)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wedding')}
            className={`px-4 sm:px-6 py-2 rounded-full text-xs uppercase tracking-caps font-medium transition-all duration-300 ${
              activeTab === 'wedding' || (activeTab === 'auto' && state !== 'before_engagement')
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Wedding (Jan 24, 2027)
          </button>
        </div>

        {/* Timer Digit Stationery Cards */}
        {isToday ? (
          <div className="bg-surface-container-lowest border-2 border-secondary/60 rounded p-8 sm:p-12 max-w-xl mx-auto shadow-sm">
            <h3 className="font-serif text-3xl sm:text-4xl text-primary italic font-normal mb-2">
              Today is the Date
            </h3>
            <p className="text-sm font-sans text-on-surface-variant">
              Two hearts, one story, one forever. Today we celebrate the sacred covenant of Christeena &amp; Jettin ♡
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 pt-2">
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded p-5 sm:p-8 flex flex-col items-center justify-center shadow-sm">
              <span className="font-serif text-3xl sm:text-5xl md:text-6xl text-primary font-normal">
                {days}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium mt-2">
                DAYS
              </span>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded p-5 sm:p-8 flex flex-col items-center justify-center shadow-sm">
              <span className="font-serif text-3xl sm:text-5xl md:text-6xl text-primary font-normal">
                {hours}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium mt-2">
                HOURS
              </span>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded p-5 sm:p-8 flex flex-col items-center justify-center shadow-sm">
              <span className="font-serif text-3xl sm:text-5xl md:text-6xl text-primary font-normal">
                {minutes}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium mt-2">
                MINUTES
              </span>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded p-5 sm:p-8 flex flex-col items-center justify-center shadow-sm">
              <span className="font-serif text-3xl sm:text-5xl md:text-6xl text-secondary font-normal">
                {seconds}
              </span>
              <span className="text-[10px] sm:text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium mt-2">
                SECONDS
              </span>
            </div>
          </div>
        )}

        <p className="text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto leading-relaxed">
          Kindly reserve the dates to rejoice in our union. We look forward to creating lifelong memories together.
        </p>
      </div>
    </section>
  );
}
