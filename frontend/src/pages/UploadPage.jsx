import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, CheckCircle, Image as ImageIcon, X, Loader2, Camera, Heart, QrCode, KeyRound, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function UploadPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const invitationToken = searchParams.get('invite') || searchParams.get('token');
  const { user, isGuest, loading: authLoading, loginGuestWithInvitation, logout, checkAuth } = useAuth();
  const [selectedFile, setSelectedFile]     = useState(null);
  const [previewUrl, setPreviewUrl]     = useState('');
  const [name, setName]                 = useState('');
  const [eventType, setEventType]       = useState('wedding');
  const [caption, setCaption]           = useState('');
  const [loading, setLoading]           = useState(false);
  const [success, setSuccess]           = useState(false);
  const [error, setError]               = useState('');
  const [dragOver, setDragOver]         = useState(false);
  const [invitationLoginLoading, setInvitationLoginLoading] = useState(false);
  const invitationLoginAttempted = useRef(false);

  const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const MAX_MB   = 10;

  useEffect(() => {
    if (authLoading || !invitationToken || invitationLoginAttempted.current) return;
    invitationLoginAttempted.current = true;
    setInvitationLoginLoading(true);
    loginGuestWithInvitation(invitationToken)
      .then(() => {
        navigate('/upload', { replace: true });
      })
      .catch((err) => {
        setError(err.message || 'This guest invitation QR code is invalid or expired.');
        navigate('/upload', { replace: true });
      })
      .finally(() => {
        setInvitationLoginLoading(false);
      });
  }, [authLoading, invitationToken, loginGuestWithInvitation, navigate]);

  useEffect(() => {
    setName(user?.displayName || user?.name || '');
  }, [user]);

  const processFile = (file) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type.toLowerCase())) {
      setError('Please choose a JPEG, PNG, or WebP photo.');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Photo must be under ${MAX_MB} MB.`);
      return;
    }
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileInput = (e) => processFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) { setError('Please choose a photo first.'); return; }
    if (!name.trim())  { setError('Please enter your name.'); return; }

    setLoading(true);
    setError('');

    try {
      const form = new FormData();
      form.append('image',     selectedFile);
      form.append('name',      name.trim());
      form.append('eventType', eventType);
      form.append('caption',   caption.trim());

      const res = await api.post('/memories/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setSuccess(true);
        clearFile();
        setCaption('');
        checkAuth();
      }
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Minimal header */}
      <header className="bg-surface/90 backdrop-blur-md border-b border-outline-variant/60 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3">
          <span className="font-serif italic font-bold text-primary text-xl tracking-tight">
            C &amp; J
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-base text-primary font-normal tracking-wide">
              Christeena <span className="italic text-secondary">&amp;</span> Jettin
            </span>
            <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-medium">
              Wedding • 24 Jan 2027
            </span>
          </div>
        </Link>
        <div className="flex items-center space-x-4">
          {isGuest && (
            <>
              <Link
                to="/guest/my-uploads"
                className="inline-flex items-center space-x-1 text-xs uppercase tracking-caps text-primary hover:text-secondary transition-colors font-medium"
              >
                <User className="w-3.5 h-3.5 text-secondary" />
                <span>My Uploads</span>
              </Link>
              <button
                onClick={logout}
                title="Log out"
                className="text-on-surface-variant hover:text-primary p-1"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
          <Link
            to="/gallery"
            className="text-xs uppercase tracking-caps text-secondary hover:text-primary transition-colors font-medium border-b border-secondary/40 pb-0.5"
          >
            View Gallery
          </Link>
        </div>
      </header>

      {/* Main upload area */}
      <main className="flex-grow flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-xl">

          {/* Title */}
          <div className="text-center mb-8 space-y-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary-container/30 mb-3">
              <Camera className="w-7 h-7 text-secondary" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-primary font-normal">
              Share a Memory
            </h1>
            <p className="text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Upload your favourite candid moments from Christeena &amp; Jettin's celebrations. 
              It goes straight to the couple's private heirloom album.
            </p>
            <div className="flex items-center justify-center space-x-2 text-secondary pt-1">
              <span className="w-8 h-px bg-outline-variant" />
              <Heart className="w-3.5 h-3.5 fill-secondary" />
              <span className="w-8 h-px bg-outline-variant" />
            </div>
          </div>

          {authLoading || invitationLoginLoading ? (
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-10 text-center space-y-3 shadow-card">
              <Loader2 className="w-8 h-8 animate-spin text-secondary mx-auto" />
              <p className="text-sm text-on-surface-variant">Signing you in with your invitation…</p>
            </div>
          ) : !isGuest ? (
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-8 text-center space-y-5 shadow-card">
              {error && (
                <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-sm border border-error/20">
                  {error}
                </div>
              )}
              <div className="w-12 h-12 rounded-full bg-secondary-container/30 text-secondary mx-auto flex items-center justify-center">
                <QrCode className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif text-2xl text-primary">Guest sign-in required</h2>
                <p className="text-sm text-on-surface-variant leading-relaxed max-w-md mx-auto">
                  Scan your personal invitation QR code to log in directly and unlock photo uploads, or sign in with your guest passcode.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                <Link
                  to="/login?redirect=/upload"
                  className="inline-flex items-center justify-center space-x-2 bg-primary text-surface px-6 py-3 rounded-lg text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
                >
                  <KeyRound className="w-4 h-4 text-secondary" />
                  <span>Guest Passcode Login</span>
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center border border-outline text-primary px-6 py-3 rounded-lg text-xs uppercase tracking-caps font-medium hover:border-primary transition-colors"
                >
                  Back to Invitation
                </Link>
              </div>
            </div>
          ) : success ? (
            /* ── Success state ── */
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-10 text-center space-y-5 shadow-card animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-tertiary-fixed text-on-tertiary-fixed mx-auto flex items-center justify-center shadow-sm">
                <CheckCircle className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <h2 className="font-serif text-2xl text-primary font-medium">Photo Received!</h2>
                <p className="text-sm text-on-surface-variant max-w-xs mx-auto leading-relaxed">
                  Thank you for sharing this moment. It will appear in the gallery after a quick review.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  onClick={() => setSuccess(false)}
                  className="inline-flex items-center justify-center space-x-2 bg-primary text-surface px-6 py-3 rounded-lg text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm"
                >
                  <Upload className="w-4 h-4 text-secondary" />
                  <span>Upload Another</span>
                </button>
                <Link
                  to="/gallery"
                  className="inline-flex items-center justify-center space-x-2 border border-outline text-primary px-6 py-3 rounded-lg text-xs uppercase tracking-caps font-medium hover:border-primary transition-colors"
                >
                  <span>See Gallery</span>
                </Link>
              </div>
            </div>
          ) : (
            /* ── Upload form ── */
            <form
              onSubmit={handleSubmit}
              className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-6 sm:p-8 shadow-card space-y-6"
            >
              {error && (
                <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-sm border border-error/20">
                  {error}
                </div>
              )}

              {/* ── Drop zone / preview ── */}
              {!previewUrl ? (
                <label
                  htmlFor="qr-upload-input"
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer block transition-colors ${
                    dragOver
                      ? 'border-secondary bg-secondary-container/10'
                      : 'border-outline-variant hover:border-secondary bg-surface-container-low/30 hover:bg-secondary-container/5'
                  }`}
                >
                  <input
                    id="qr-upload-input"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center space-y-3">
                    <div className="w-14 h-14 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-secondary shadow-sm">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="font-medium text-primary text-base">
                        Tap to choose a photo
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1">
                        or drag &amp; drop here · JPEG, PNG, WebP · up to {MAX_MB} MB
                      </p>
                    </div>
                  </div>
                </label>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-outline-variant shadow-sm">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full max-h-80 object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute top-3 right-3 bg-primary/80 backdrop-blur-sm text-surface p-2 rounded-full hover:bg-primary transition-colors shadow"
                    title="Remove"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="px-3 py-2 bg-surface-container-low text-xs text-on-surface-variant text-center">
                    {selectedFile?.name} &nbsp;·&nbsp; {(selectedFile?.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              )}

              {/* ── Fields ── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium block">
                    Your Name / Family *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    readOnly
                    placeholder="e.g. Thomas & Family"
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 text-sm text-primary focus:border-secondary focus:outline-none placeholder:text-outline-variant"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium block">
                    Which Celebration?
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 text-sm text-primary focus:border-secondary focus:outline-none"
                  >
                    <option value="engagement">Engagement — 29 Nov 2026</option>
                    <option value="wedding">Holy Matrimony — 24 Jan 2027</option>
                    <option value="reception">Evening Reception</option>
                    <option value="candids">Candids &amp; Photobooth</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant font-medium block">
                  A Blessing or Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Leave a prayer, memory, or congratulations for the couple…"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 text-sm text-primary focus:border-secondary focus:outline-none placeholder:text-outline-variant resize-none"
                />
              </div>

              {/* ── Submit ── */}
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center space-x-2.5 bg-primary text-surface py-4 rounded-lg text-sm uppercase tracking-caps font-semibold hover:bg-primary-container transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-secondary" />
                    <span>Uploading…</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-5 h-5 text-secondary" />
                    <span>Share This Memory</span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-on-surface-variant">
                Photos are privately reviewed before appearing in the gallery.
              </p>
            </form>
          )}
        </div>
      </main>

      {/* Minimal footer */}
      <footer className="text-center py-5 text-xs text-on-surface-variant border-t border-outline-variant/40">
        © 2026–2027 Christeena &amp; Jettin &nbsp;·&nbsp; #ChristeenaAndJettin2026
      </footer>
    </div>
  );
}
