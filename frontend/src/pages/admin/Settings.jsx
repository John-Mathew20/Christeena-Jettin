import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Upload, Check, Loader2, Save, Image as ImageIcon, MapPin, Church, Sparkles, AlertCircle, Music } from 'lucide-react';

export default function Settings() {
  const [wedding, setWedding] = useState(null);
  const [events, setEvents] = useState([]);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  // File upload states
  const [coupleFile, setCoupleFile] = useState(null);
  const [couplePreview, setCouplePreview] = useState('');
  const [coupleUploading, setCoupleUploading] = useState(false);

  const [venueFiles, setVenueFiles] = useState({});
  const [venueUploading, setVenueUploading] = useState({});
  const [audioFile, setAudioFile] = useState(null);
  const [audioTitle, setAudioTitle] = useState('');
  const [audioUploading, setAudioUploading] = useState(false);

  const [savingSettings, setSavingSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadSettings = async () => {
    try {
      const res = await api.get('/admin/settings');
      if (res.data.success) {
        setWedding(res.data.wedding);
        setAudioTitle(res.data.wedding?.audioTrack?.title || '');
        setEvents(res.data.events);
        setQuote(res.data.quote);
      }
    } catch (e) {
      console.warn('Failed to load settings', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAudio = async () => {
    if (!audioFile) return;
    setAudioUploading(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const formData = new FormData();
      formData.append('audio', audioFile);
      formData.append('title', audioTitle.trim());

      const res = await api.post('/admin/assets/audio', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setWedding((prev) => ({ ...prev, audioTrack: res.data.audioTrack }));
        setAudioTitle(res.data.audioTrack.title);
        setAudioFile(null);
        setStatusMessage('Wedding background music updated for all visitors.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update background music');
    } finally {
      setAudioUploading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleCoupleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoupleFile(file);
      setCouplePreview(URL.createObjectURL(file));
    }
  };

  const handleUploadCoupleImage = async () => {
    if (!coupleFile) return;
    setCoupleUploading(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const formData = new FormData();
      formData.append('image', coupleFile);

      const res = await api.post('/admin/assets/couple-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setWedding((prev) => ({ ...prev, coupleImage: res.data.coupleImage }));
        setCoupleFile(null);
        setCouplePreview('');
        setStatusMessage('Couple photograph replaced and synchronized across public invitation!');
        setTimeout(() => setStatusMessage(''), 4000);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update couple photograph');
    } finally {
      setCoupleUploading(false);
    }
  };

  const handleUploadVenueImage = async (eventId) => {
    const file = venueFiles[eventId];
    if (!file) return;

    setVenueUploading((prev) => ({ ...prev, [eventId]: true }));
    setErrorMessage('');
    setStatusMessage('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post(`/admin/assets/venue-image/${eventId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setEvents((prev) =>
          prev.map((ev) => (ev._id === eventId ? res.data.event : ev))
        );
        setVenueFiles((prev) => {
          const updated = { ...prev };
          delete updated[eventId];
          return updated;
        });
        setStatusMessage('Venue photograph replaced successfully!');
        setTimeout(() => setStatusMessage(''), 4000);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update venue photograph');
    } finally {
      setVenueUploading((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  const handleSaveAllSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await api.put('/admin/settings', {
        weddingData: wedding,
        eventsData: events,
        quoteData: quote,
      });

      if (res.data.success) {
        setStatusMessage('All invitation dates, venues, and scripture settings saved!');
        setTimeout(() => setStatusMessage(''), 4000);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-on-surface-variant text-sm">
        Loading invitation configuration...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">
      {/* Header */}
      <div className="border-b border-outline-variant/60 pb-6">
        <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
          INVITATION ARCHITECTURE
        </span>
        <h1 className="font-serif text-3xl text-primary font-normal mt-1">
          Wedding Settings &amp; Asset Management
        </h1>
        <p className="text-xs text-on-surface-variant mt-1">
          Replace couple and venue photographs on Cloudinary, update countdown target dates, venues, and scripture without database recreation.
        </p>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-xs flex items-center space-x-2 animate-fadeIn">
          <Check className="w-4 h-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded bg-error-container text-on-error-container text-xs flex items-center space-x-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* SECTION 1: CRITICAL ADMIN-EDITABLE COUPLE PHOTOGRAPH */}
      <section className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-8 shadow-card space-y-6">
        <div className="border-b border-outline-variant/60 pb-3 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl text-primary font-medium">
              Featured Couple Photograph
            </h2>
            <p className="text-xs text-on-surface-variant">
              Central photograph rendered on the Home page Polaroid collage and wedding invitations.
            </p>
          </div>
          <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-semibold bg-secondary-container/40 px-2.5 py-1 rounded">
            Live Asset
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Current Active Preview */}
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium block">
              Currently Active Photograph
            </span>
            <div className="bg-surface-container-low p-3 rounded border border-outline-variant/70 max-w-xs mx-auto md:mx-0">
              <div className="aspect-[4/5] bg-surface-container rounded overflow-hidden">
                <img
                  src={couplePreview || wedding?.coupleImage?.url}
                  alt="Couple Photograph"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] text-outline text-center mt-2 truncate">
                Public ID: {wedding?.coupleImage?.publicId || 'default'}
              </p>
            </div>
          </div>

          {/* Upload New Image Tray */}
          <div className="space-y-4">
            <label className="border-2 border-dashed border-outline-variant hover:border-secondary transition-colors rounded p-6 text-center bg-surface-container-low/40 cursor-pointer block">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCoupleFileChange}
                className="hidden"
              />
              <div className="flex flex-col items-center space-y-2">
                <Upload className="w-6 h-6 text-secondary" />
                <p className="text-xs font-sans font-medium text-primary">
                  Choose new couple photo from device
                </p>
                <p className="text-[10px] text-on-surface-variant">
                  JPEG, PNG, or WebP (up to 10 MB)
                </p>
              </div>
            </label>

            {coupleFile && (
              <div className="p-3 bg-secondary-container/30 border border-secondary/40 rounded text-xs flex items-center justify-between">
                <span className="truncate max-w-[200px] text-primary font-medium">
                  {coupleFile.name}
                </span>
                <button
                  type="button"
                  onClick={handleUploadCoupleImage}
                  disabled={coupleUploading}
                  className="inline-flex items-center space-x-1.5 bg-primary text-surface px-4 py-1.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
                >
                  {coupleUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-secondary" />
                      <span>Save &amp; Publish</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: VENUE PHOTOGRAPHS */}
      <section className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-8 shadow-card space-y-6">
        <div className="border-b border-outline-variant/60 pb-3">
          <h2 className="font-serif text-xl text-primary font-medium">
            Venue Photographs &amp; Polaroids
          </h2>
          <p className="text-xs text-on-surface-variant">
            Featured in the dynamic Polaroid card that switches automatically between Engagement and Wedding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => (
            <div key={ev._id} className="bg-surface-container-low p-4 rounded border border-outline-variant/60 space-y-3">
              <div className="flex justify-between items-center text-xs uppercase tracking-caps font-medium pb-2 border-b border-outline-variant/40">
                <span className="text-primary font-semibold">{ev.type.toUpperCase()}</span>
                <span className="text-secondary line-clamp-1">{ev.venueName}</span>
              </div>

              <div className="aspect-[16/9] bg-surface-container rounded overflow-hidden">
                <img
                  src={ev.venueImage?.url}
                  alt={ev.venueName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-[11px] text-on-surface-variant cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setVenueFiles((prev) => ({ ...prev, [ev._id]: file }));
                      }
                    }}
                    className="text-xs"
                  />
                </label>

                {venueFiles[ev._id] && (
                  <button
                    type="button"
                    onClick={() => handleUploadVenueImage(ev._id)}
                    disabled={venueUploading[ev._id]}
                    className="w-full inline-flex items-center justify-center space-x-1.5 bg-primary text-surface py-2 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {venueUploading[ev._id] ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-secondary" />
                    )}
                    <span>Update {ev.venueName} Photo</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHARED BACKGROUND MUSIC */}
      <section className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-8 shadow-card space-y-5">
        <div className="border-b border-outline-variant/60 pb-3">
          <h2 className="font-serif text-xl text-primary font-medium">Wedding Background Music</h2>
          <p className="text-xs text-on-surface-variant">
            Upload an audio file you are authorized to use. The selected track is shared across the wedding website.
          </p>
        </div>

        {wedding?.audioTrack?.url && (
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm text-primary">
              <Music className="h-4 w-4 text-secondary" />
              {wedding.audioTrack.title || 'Current music track'}
            </p>
            <audio controls preload="none" src={wedding.audioTrack.url} className="w-full" />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-on-surface-variant">
            Track title
            <input
              type="text"
              maxLength={120}
              value={audioTitle}
              onChange={(e) => setAudioTitle(e.target.value)}
              placeholder="Enter track title"
              className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-primary"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-on-surface-variant">
            Choose audio file (MP3, M4A, WAV, OGG, AAC; up to 25 MB)
            <input
              type="file"
              accept="audio/mpeg,audio/mp4,audio/wav,audio/x-wav,audio/ogg,audio/aac,.mp3,.m4a,.wav,.ogg,.aac"
              onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              className="block w-full text-xs"
            />
          </label>
        </div>

        {audioFile && (
          <div className="flex flex-col gap-3 rounded border border-secondary/40 bg-secondary-container/30 p-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="truncate text-xs font-medium text-primary">{audioFile.name}</span>
            <button
              type="button"
              onClick={handleUploadAudio}
              disabled={audioUploading || !audioTitle.trim()}
              className="inline-flex items-center justify-center gap-2 rounded bg-primary px-4 py-2 text-xs font-medium uppercase tracking-caps text-surface shadow-sm transition-colors hover:bg-primary-container disabled:opacity-50"
            >
              {audioUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-secondary" />}
              <span>{audioUploading ? 'Uploading…' : 'Save & Publish Music'}</span>
            </button>
          </div>
        )}
      </section>

      {/* SECTION 3: EVENT DATES, VENUE NAMES & ADDRESSES */}
      <form onSubmit={handleSaveAllSettings} className="space-y-8">
        <section className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-outline-variant/60 pb-3 flex justify-between items-center">
            <div>
              <h2 className="font-serif text-xl text-primary font-medium">
                Confirmed Event Itinerary &amp; Dates
              </h2>
              <p className="text-xs text-on-surface-variant">
                Controls the real-time countdown target and schedule card information.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center space-x-1.5 bg-primary text-surface px-5 py-2 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
            >
              {savingSettings ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-secondary" />}
              <span>Save All Changes</span>
            </button>
          </div>

          <div className="space-y-8">
            {events.map((ev, idx) => (
              <div key={ev._id || idx} className="p-5 rounded bg-surface-container-low border border-outline-variant/60 space-y-4">
                <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold block">
                  {ev.type.toUpperCase()} EVENT CONFIGURATION
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                      Event Title
                    </label>
                    <input
                      type="text"
                      value={ev.title}
                      onChange={(e) => {
                        const updated = [...events];
                        updated[idx].title = e.target.value;
                        setEvents(updated);
                      }}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                      Venue Name
                    </label>
                    <input
                      type="text"
                      value={ev.venueName}
                      onChange={(e) => {
                        const updated = [...events];
                        updated[idx].venueName = e.target.value;
                        setEvents(updated);
                      }}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                      Venue Full Address
                    </label>
                    <input
                      type="text"
                      value={ev.venueAddress}
                      onChange={(e) => {
                        const updated = [...events];
                        updated[idx].venueAddress = e.target.value;
                        setEvents(updated);
                      }}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                      Google Maps URL
                    </label>
                    <input
                      type="text"
                      value={ev.googleMapsUrl}
                      onChange={(e) => {
                        const updated = [...events];
                        updated[idx].googleMapsUrl = e.target.value;
                        setEvents(updated);
                      }}
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: SCRIPTURE QUOTE & GIFT ADDRESS */}
        <section className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-outline-variant/60 pb-3">
            <h2 className="font-serif text-xl text-primary font-medium">
              Scripture Quotes &amp; Gift Address
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                Primary Scripture Text
              </label>
              <textarea
                rows={2}
                value={quote?.text || ''}
                onChange={(e) => setQuote({ ...quote, text: e.target.value })}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                Primary Verse Citation
              </label>
              <input
                type="text"
                value={quote?.verse || ''}
                onChange={(e) => setQuote({ ...quote, verse: e.target.value })}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="w-full inline-flex items-center justify-center space-x-2 bg-primary text-surface py-3 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container disabled:opacity-50 transition-colors shadow-sm"
          >
            {savingSettings ? <Loader2 className="w-4 h-4 animate-spin text-secondary" /> : <Save className="w-4 h-4 text-secondary" />}
            <span>Save All Invitation Settings</span>
          </button>
        </section>
      </form>
    </div>
  );
}
