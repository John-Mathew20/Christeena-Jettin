import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, CheckCircle, Image as ImageIcon, X, Loader2, Camera, QrCode, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function MemoriesUploadSection() {
  const { user, isGuest, loading: authLoading, checkAuth } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState('wedding');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.displayName || user?.name || '');
  }, [user]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type.toLowerCase())) {
      setError('Please select a JPG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10 MB limit.');
      return;
    }

    setError('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a photograph to upload.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('name', name);
      formData.append('eventType', eventType);
      formData.append('caption', caption);

      const res = await api.post('/memories/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setSuccess(true);
        clearSelection();
        setCaption('');
        checkAuth();
      }
    } catch (err) {
      setError(err.message || 'We couldn’t upload your photo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="memories" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 py-20">
      <div className="text-center space-y-3 mb-10">
        <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
          CAPTURE THE MOMENT
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
          Share Your Memories with Us
        </h2>
        <p className="text-sm text-on-surface-variant max-w-lg mx-auto leading-relaxed">
          Help us assemble our family heirloom album. Upload candid moments, smiles, and prayers from our special days.
        </p>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-lg p-6 sm:p-10 shadow-card">
        {authLoading ? (
          <div className="text-center py-12 space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-secondary mx-auto" />
            <p className="text-xs uppercase tracking-caps text-on-surface-variant">Checking guest invitation…</p>
          </div>
        ) : !isGuest ? (
          <div className="text-center py-10 space-y-5">
            <div className="w-12 h-12 rounded-full bg-secondary-container/30 text-secondary mx-auto flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-2xl text-primary font-medium">Guest sign-in required</h3>
              <p className="text-sm text-on-surface-variant max-w-md mx-auto leading-relaxed">
                Scan your personal invitation QR code to log in directly to your upload page, or sign in with your guest passcode. Only invited guests can submit photos.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/login?redirect=/upload"
                className="inline-flex items-center justify-center space-x-2 bg-primary text-surface px-6 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
              >
                <KeyRound className="w-3.5 h-3.5 text-secondary" />
                <span>Guest Passcode Login</span>
              </Link>
              <Link
                to="/upload"
                className="inline-flex items-center justify-center border border-outline text-primary px-6 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:border-primary transition-colors"
              >
                Open Guest Upload Portal
              </Link>
            </div>
          </div>
        ) : success ? (
          <div className="text-center py-10 space-y-4 animate-fadeIn">
            <div className="w-14 h-14 rounded-full bg-tertiary-fixed text-on-tertiary-fixed mx-auto flex items-center justify-center">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl text-primary font-medium">
              ✓ PHOTO SUBMITTED
            </h3>
            <p className="text-sm text-on-surface-variant max-w-md mx-auto leading-relaxed">
              Your memory has been received with love. It will appear in the celebration gallery following concierge review.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="inline-flex items-center space-x-2 bg-primary text-surface px-6 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
            >
              <span>Upload Another Photo</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3.5 rounded bg-error-container text-on-error-container text-xs border border-error/20">
                {error}
              </div>
            )}

            {/* Dropzone & Preview Canvas */}
            {!previewUrl ? (
              <label
                htmlFor="photo-upload-input"
                className="border-2 border-dashed border-outline-variant hover:border-secondary transition-colors rounded p-8 sm:p-12 text-center bg-surface-container-low/40 cursor-pointer block group"
              >
                <input
                  id="photo-upload-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-secondary group-hover:scale-105 transition-transform shadow-sm">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-sans text-sm font-medium text-primary">
                      Click to select photograph, or drag &amp; drop here
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      JPEG, PNG, or WebP (up to 10 MB)
                    </p>
                  </div>
                </div>
              </label>
            ) : (
              <div className="relative rounded border border-outline-variant overflow-hidden max-w-md mx-auto">
                <img
                  src={previewUrl}
                  alt="Selected Preview"
                  className="w-full max-h-72 object-cover"
                />
                <button
                  type="button"
                  onClick={clearSelection}
                  className="absolute top-2 right-2 bg-primary/80 text-surface p-1.5 rounded-full hover:bg-primary transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="p-2 text-center bg-surface-container-low text-xs text-on-surface-variant">
                  {selectedFile?.name} ({(selectedFile?.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              </div>
            )}

            {/* Form Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
                  Your Name / Family *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  readOnly
                  placeholder="e.g. Eleanor Vance & Family"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none placeholder:text-outline-variant"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
                  Event Moment *
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none"
                >
                  <option value="engagement">The Engagement Ceremony</option>
                  <option value="wedding">Holy Matrimony &amp; Crowning</option>
                  <option value="reception">Evening Gala Reception</option>
                  <option value="candids">Candids &amp; Photobooth</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
                Blessing or Heartfelt Note (Optional)
              </label>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Leave a sweet memory, prayer, or congratulatory note for Christeena & Jettin..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none placeholder:text-outline-variant"
              ></textarea>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2 text-xs text-on-surface-variant">
                <Camera className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                <span>Signed in as {user?.displayName || user?.name}. Photos are reviewed before gallery publication.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-primary text-surface px-8 py-3 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-secondary" />
                    <span>Archiving...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 text-secondary" />
                    <span>Upload to Shared Album</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
