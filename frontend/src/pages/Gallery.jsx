import React, { useEffect, useState } from 'react';
import api from '../services/api';
import PhotoCarousel from '../components/PhotoCarousel';
import PhotoModal from '../components/PhotoModal';
import { Camera, Heart, Maximize2, Upload, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Gallery() {
  const [memories, setMemories] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMemories = async () => {
    try {
      const res = await api.get('/memories/approved');
      if (res.data.success) {
        setMemories(res.data.memories);
      }
    } catch (e) {
      console.warn('Failed to load gallery', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleLikeUpdated = (photoId, newCount) => {
    setMemories((prev) =>
      prev.map((m) => (m._id === photoId ? { ...m, likeCount: newCount } : m))
    );
    if (selectedPhoto && selectedPhoto._id === photoId) {
      setSelectedPhoto((prev) => ({ ...prev, likeCount: newCount }));
    }
  };

  const filtered =
    filter === 'all'
      ? memories
      : memories.filter((m) => m.eventType === filter);

  return (
    <div className="space-y-12 pb-24">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-12 sm:pt-16 text-center">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded bg-secondary-container/40 text-primary text-xs uppercase tracking-caps font-semibold mb-4">
          <Camera className="w-3.5 h-3.5 text-secondary" />
          <span>MEMORIES IN MOTION</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-primary font-normal mb-4">
          The Celebration Gallery
        </h1>

        <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-2xl mx-auto mb-8 leading-relaxed">
          A living archive of laughter, heartfelt embraces, and sacred vows shared by our beloved guests. Thank you for framing our most cherished moments.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="/#memories"
            className="inline-flex items-center space-x-2 bg-primary text-surface px-6 py-3 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
          >
            <Upload className="w-4 h-4 text-secondary" />
            <span>Upload a Memory</span>
          </a>
        </div>
      </section>

      {/* Automatic Film Strip Carousel (Stitch Reference) */}
      <PhotoCarousel
        memories={memories}
        onSelectPhoto={(photo) => setSelectedPhoto(photo)}
      />

      {/* Filter Tabs & Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-4">
        <div className="flex flex-col md:flex-row items-center justify-between pb-8 border-b border-outline-variant/60 gap-4">
          <div>
            <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold block mb-1">
              CURATED GUEST CONTRIBUTIONS
            </span>
            <h2 className="font-serif text-2xl text-primary">Guestbook &amp; Keepsake Frames</h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-2 md:pb-0">
            {[
              { id: 'all', label: `All Moments (${memories.length})` },
              { id: 'engagement', label: 'The Engagement' },
              { id: 'wedding', label: 'Ceremony & Vows' },
              { id: 'reception', label: 'Gala Reception' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded text-xs uppercase tracking-caps font-medium transition-all whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-primary text-surface shadow-sm'
                    : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-20 text-on-surface-variant text-sm">
            Loading memories...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-low rounded border border-dashed border-outline-variant p-8 my-8">
            <Camera className="w-10 h-10 text-secondary mx-auto mb-3 opacity-60" />
            <h3 className="font-serif text-xl text-primary font-medium">
              Our memories are just beginning
            </h3>
            <p className="text-sm text-on-surface-variant mt-1 mb-4">
              Be the first to share a moment from our special days.
            </p>
            <a
              href="/#memories"
              className="inline-flex items-center space-x-2 bg-primary text-surface px-5 py-2.5 rounded text-xs uppercase tracking-caps"
            >
              <Upload className="w-3.5 h-3.5 text-secondary" />
              <span>Share a Moment</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {filtered.map((item) => (
              <article
                key={item._id}
                className="bg-surface-container-lowest border border-outline-variant/70 rounded p-5 flex flex-col justify-between hover:shadow-card hover:border-primary/40 transition-all duration-300 group"
              >
                <div>
                  <div className="relative aspect-square overflow-hidden rounded bg-surface-container mb-4">
                    <img
                      src={item.image?.secureUrl}
                      alt={item.caption || 'Memory'}
                      onClick={() => setSelectedPhoto(item)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-zoom-in"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedPhoto(item)}
                      title="Expand View"
                      aria-label="View photo full size"
                      className="absolute top-2.5 right-2.5 bg-surface/85 backdrop-blur-sm p-2 rounded-full text-primary hover:bg-surface transition-colors shadow-sm"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <span className="absolute bottom-2.5 left-2.5 bg-surface/90 backdrop-blur-sm text-[10px] uppercase tracking-caps font-semibold px-2 py-0.5 rounded text-primary border border-outline-variant/40">
                      {item.eventType}
                    </span>
                  </div>

                  {item.caption && (
                    <p className="font-serif italic text-sm text-primary mb-3 line-clamp-3">
                      “{item.caption}”
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-outline-variant/50 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-primary line-clamp-1">
                      {item.uploader?.name || 'Honored Guest'}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await api.post(`/memories/${item._id}/like`);
                        if (res.data.success) {
                          handleLikeUpdated(item._id, res.data.likeCount);
                        }
                      } catch (err) {
                        console.warn(err);
                      }
                    }}
                    className="inline-flex items-center space-x-1 text-on-surface-variant hover:text-error transition-colors px-2 py-1 rounded"
                  >
                    <Heart className="w-3.5 h-3.5 text-secondary" />
                    <span className="font-medium text-xs">{item.likeCount || 0}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <PhotoModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onLikeUpdated={handleLikeUpdated}
        />
      )}
    </div>
  );
}
