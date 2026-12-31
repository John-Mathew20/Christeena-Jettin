import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PhotoCarousel({ memories = [], onSelectPhoto }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const containerRef = useRef(null);

  const scrollForward = () => {
    if (!containerRef.current) return;
    const cardWidth = 320;
    if (containerRef.current.scrollLeft + containerRef.current.clientWidth >= containerRef.current.scrollWidth - 20) {
      containerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      containerRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
    }
  };

  const scrollBackward = () => {
    if (!containerRef.current) return;
    const cardWidth = 320;
    if (containerRef.current.scrollLeft <= 20) {
      containerRef.current.scrollTo({ left: containerRef.current.scrollWidth, behavior: 'smooth' });
    } else {
      containerRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      scrollForward();
    }, 5000); // 5-second automatic rotation
    return () => clearInterval(timer);
  }, [isPlaying]);

  const displayList = memories.slice(0, 8);
  if (displayList.length === 0) return null;

  return (
    <section className="w-full bg-surface-container-low border-y border-outline-variant/60 py-16 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold block mb-1">
            CANDID MOMENTS &amp; VOWS
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-primary font-normal">
            Cinematic Film Strip
          </h2>
        </div>

        {/* Playback & Step Controls */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center space-x-2 border border-outline-variant bg-surface-container-lowest px-4 py-2 rounded text-primary hover:border-primary text-xs uppercase tracking-caps font-medium transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-secondary" />
                <span>Pause Reel</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-secondary" />
                <span>Resume Reel</span>
              </>
            )}
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={scrollBackward}
              aria-label="Previous photo"
              className="w-9 h-9 rounded-full border border-outline text-primary hover:bg-surface-container-lowest flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={scrollForward}
              aria-label="Next photo"
              className="w-9 h-9 rounded-full border border-outline text-primary hover:bg-surface-container-lowest flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Ribbon Reel */}
      <div
        ref={containerRef}
        className="flex overflow-x-auto gap-4 sm:gap-6 px-4 sm:px-6 lg:px-12 py-4 scroll-smooth snap-x snap-mandatory no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {displayList.map((item, index) => {
          const rotationClass =
            index % 3 === 0 ? '-rotate-1' : index % 3 === 1 ? 'rotate-2' : '-rotate-2';
          return (
            <div
              key={item._id || index}
              onClick={() => onSelectPhoto && onSelectPhoto(item)}
              className={`flex-none w-[260px] sm:w-[300px] md:w-[340px] snap-center transform ${rotationClass} hover:rotate-0 hover:scale-105 transition-all duration-300 cursor-pointer`}
            >
              <div className="bg-surface-container-lowest p-3 rounded-sm border border-outline-variant/70 shadow-card">
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-surface-container">
                  <img
                    src={item.image?.secureUrl}
                    alt={item.caption || 'Wedding Memory'}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 font-serif text-3xl sm:text-4xl text-surface-container-lowest drop-shadow-md select-none font-normal tracking-tight">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 bg-primary/75 backdrop-blur-sm text-surface px-2.5 py-1 text-[10px] uppercase tracking-caps rounded-sm truncate">
                    {item.uploader?.name || 'Cherished Memory'}
                  </div>
                </div>
                <div className="pt-2.5 pb-0.5 flex justify-between items-center text-on-surface-variant text-[11px] uppercase tracking-wider">
                  <span className="truncate max-w-[150px]">{item.eventType}</span>
                  <span className="text-secondary font-medium">♡ {item.likeCount || 0}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
