import React, { useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';

export default function AudioPlayer({ audioUrl, title }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audioUrl || !audio) return undefined;

    audio.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));

    return () => {
      audio.pause();
    };
  }, [audioUrl]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  if (!audioUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <audio
        ref={audioRef}
        src={audioUrl}
        autoPlay
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={togglePlayback}
        className="flex items-center space-x-2 rounded-full border border-outline-variant/80 bg-surface-container-lowest/95 px-3.5 py-2.5 text-primary shadow-card backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-secondary"
        aria-label={`${isPlaying ? 'Pause' : 'Play'} ${title || 'wedding music'}`}
        title={`${isPlaying ? 'Pause' : 'Play'} ${title || 'wedding music'}`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary-container/50 text-secondary">
          {isPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </span>
        <span className="hidden max-w-36 truncate text-xs font-medium uppercase tracking-caps text-primary sm:inline">
          {isPlaying ? title || 'Wedding Music' : 'Play Music'}
        </span>
        {!isPlaying && <Music className="h-3.5 w-3.5 text-secondary sm:hidden" />}
      </button>
    </div>
  );
}
