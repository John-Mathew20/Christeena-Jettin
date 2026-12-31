import React, { useEffect } from 'react';
import { X, Heart, Calendar, User, Tag } from 'lucide-react';
import api from '../services/api';

export default function PhotoModal({ photo, onClose, onLikeUpdated, showLike = true, heading = 'MEMORIES ARCHIVE' }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!photo) return null;

  const handleLike = async () => {
    try {
      const res = await api.post(`/memories/${photo._id}/like`);
      if (res.data.success && onLikeUpdated) {
        onLikeUpdated(photo._id, res.data.likeCount);
      }
    } catch (e) {
      console.warn('Like failed', e);
    }
  };

  const formattedDate = photo.createdAt
    ? new Date(photo.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Celebration Day';

  return (
    <div
      className="fixed inset-0 z-[60] bg-primary/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-surface-container-lowest max-w-6xl w-full border border-outline-variant rounded-lg overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[96vh] md:max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Expanded photograph"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 bg-surface/80 backdrop-blur-sm p-1.5 rounded-full text-on-surface-variant hover:text-primary transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Canvas */}
        <div className="min-h-0 md:w-3/5 bg-black flex items-center justify-center overflow-hidden">
          <img
            src={photo.image?.secureUrl}
            alt={photo.caption || 'Wedding Photo'}
            className="block h-auto max-h-[65vh] w-full object-contain md:max-h-[88vh]"
          />
        </div>

        {/* Details Sidebar */}
        <div className="md:w-2/5 p-6 flex flex-col justify-between space-y-4 overflow-y-auto">
          <div className="space-y-4">
            <div className="border-b border-outline-variant/60 pb-3">
              <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-semibold block">
                {heading}
              </span>
              <h3 className="font-serif text-xl text-primary font-medium mt-1">
                {photo.uploader?.name || 'Honored Guest'}
              </h3>
            </div>

            {/* Event Tag & Date */}
            <div className="space-y-2 text-xs text-on-surface-variant">
              <div className="flex items-center space-x-2">
                <Tag className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                <span className="capitalize font-medium text-primary">
                  {photo.eventType || 'Wedding Celebration'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                <span>{formattedDate}</span>
              </div>
              {photo.uploader?.tableNumber && (
                <div className="flex items-center space-x-2">
                  <User className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                  <span>{photo.uploader.tableNumber}</span>
                </div>
              )}
            </div>

            {/* Caption / Blessing Note */}
            {photo.caption && (
              <div className="bg-surface-container-low/70 border border-outline-variant/50 p-4 rounded text-xs italic text-on-surface-variant leading-relaxed">
                “{photo.caption}”
              </div>
            )}
          </div>

          {/* Trailing Like Button */}
          {showLike && (
            <div className="pt-4 border-t border-outline-variant/50 flex items-center justify-between">
              <button
                onClick={handleLike}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded border border-outline-variant/70 text-xs text-primary hover:border-error hover:text-error transition-colors"
              >
                <Heart className="w-4 h-4 fill-error/20 text-error" />
                <span>{photo.likeCount || 0} Loves</span>
              </button>
              <span className="text-[10px] uppercase tracking-caps text-outline">Verified Guest</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
