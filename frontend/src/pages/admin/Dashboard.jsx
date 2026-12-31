import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import PhotoModal from '../../components/PhotoModal';
import {
  Check,
  X,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Clock,
  Eye,
  Camera,
  RefreshCw,
  Users,
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    pendingPhotos: 0,
    approvedPhotos: 0,
    rejectedPhotos: 0,
    totalGuests: 0,
    totalMemories: 0,
  });
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [approvedPhotos, setApprovedPhotos] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterTag, setFilterTag] = useState('all');
  const [photoView, setPhotoView] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, photosRes, approvedRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/photos/pending'),
        api.get('/admin/photos/approved'),
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (photosRes.data.success) setPendingPhotos(photosRes.data.photos);
      if (approvedRes.data.success) setApprovedPhotos(approvedRes.data.photos);
    } catch (err) {
      console.warn('Dashboard fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id) => {
    try {
      const res = await api.patch(`/admin/photos/${id}/approve`);
      if (res.data.success) {
        setApprovedPhotos((prev) => [res.data.photo, ...prev]);
        setPendingPhotos((prev) => prev.filter((p) => p._id !== id));
        setStats((prev) => ({
          ...prev,
          pendingPhotos: Math.max(0, prev.pendingPhotos - 1),
          approvedPhotos: prev.approvedPhotos + 1,
        }));
        setActionMessage('Photo approved and published to live gallery!');
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (e) {
      alert(e.message || 'Approval failed');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Reason for declining this memory:', 'Blurry or not related');
    if (reason === null) return;

    try {
      const res = await api.patch(`/admin/photos/${id}/reject`, { reason });
      if (res.data.success) {
        setPendingPhotos((prev) => prev.filter((p) => p._id !== id));
        setStats((prev) => ({
          ...prev,
          pendingPhotos: Math.max(0, prev.pendingPhotos - 1),
          rejectedPhotos: prev.rejectedPhotos + 1,
        }));
        setActionMessage('Photo rejected from queue.');
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (e) {
      alert(e.message || 'Reject failed');
    }
  };

  const handleBatchApprove = async () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one photo from the queue.');
      return;
    }
    try {
      const res = await api.post('/admin/photos/batch-approve', { ids: selectedIds });
      if (res.data.success) {
        setPendingPhotos((prev) => prev.filter((p) => !selectedIds.includes(p._id)));
        const newlyApproved = pendingPhotos.filter((photo) => selectedIds.includes(photo._id));
        setApprovedPhotos((prev) => [...newlyApproved, ...prev]);
        setStats((prev) => ({
          ...prev,
          pendingPhotos: Math.max(0, prev.pendingPhotos - selectedIds.length),
          approvedPhotos: prev.approvedPhotos + selectedIds.length,
        }));
        setSelectedIds([]);
        setActionMessage(`Approved ${selectedIds.length} photographs!`);
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (e) {
      alert(e.message || 'Batch approve failed');
    }
  };

  const handleDeletePhoto = async (photo) => {
    if (!window.confirm('Delete this approved photo from the gallery? This cannot be undone.')) return;

    try {
      const res = await api.delete(`/admin/photos/${photo._id}`);
      if (res.data.success) {
        setApprovedPhotos((prev) => prev.filter((item) => item._id !== photo._id));
        setStats((prev) => ({
          ...prev,
          approvedPhotos: Math.max(0, prev.approvedPhotos - 1),
          totalMemories: Math.max(0, prev.totalMemories - 1),
        }));
        setSelectedPhoto(null);
        setActionMessage('Approved photo deleted from the public gallery.');
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (err) {
      alert(err.message || 'Failed to delete photo');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === pendingPhotos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingPhotos.map((p) => p._id));
    }
  };

  const photosToDisplay = photoView === 'pending' ? pendingPhotos : approvedPhotos;
  const filteredPhotos = filterTag === 'all'
    ? photosToDisplay
    : photosToDisplay.filter((photo) => photo.eventType === filterTag);

  return (
    <div className="space-y-8">
      {/* Page Title & Realtime Sync Indicator */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-outline-variant/60 pb-6 gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
            <span>Guest Memories Registry</span>
            <span className="text-outline-variant">•</span>
            <span className="text-on-surface-variant">Curated Digital Heirloom</span>
          </div>
          <h1 className="font-serif text-3xl text-primary font-normal mt-1">
            Photo Moderation &amp; Curation
          </h1>
          <p className="text-xs text-on-surface-variant max-w-xl mt-1 leading-relaxed">
            Verify attendee uploads are respectful and correctly cataloged for Engagement or Wedding before they appear publicly.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center space-x-2 bg-surface-container-low border border-outline-variant px-3.5 py-2 rounded text-xs uppercase tracking-caps text-primary hover:border-primary transition-colors self-start md:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-secondary" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {actionMessage && (
        <div className="p-3.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-xs flex items-center space-x-2 animate-fadeIn">
          <Check className="w-4 h-4" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* 4 Metric Bento Stationery Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Review */}
        <div className="bg-surface-container-lowest border border-outline-variant/70 p-5 rounded-lg shadow-sm">
          <div className="flex justify-between items-center text-xs uppercase tracking-caps text-on-surface-variant font-medium">
            <span>Pending Review</span>
            <span className="bg-secondary-container text-primary text-[10px] px-2 py-0.5 rounded-full font-semibold">
              Priority
            </span>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="font-serif text-4xl text-primary font-normal">
              {stats.pendingPhotos}
            </span>
            <span className="text-xs text-on-surface-variant">awaiting check</span>
          </div>
        </div>

        {/* Approved Gallery */}
        <div className="bg-surface-container-lowest border border-outline-variant/70 p-5 rounded-lg shadow-sm">
          <div className="flex justify-between items-center text-xs uppercase tracking-caps text-on-surface-variant font-medium">
            <span>Approved Gallery</span>
            <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] px-2 py-0.5 rounded-full font-semibold">
              Live
            </span>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="font-serif text-4xl text-primary font-normal">
              {stats.approvedPhotos}
            </span>
            <span className="text-xs text-on-surface-variant">publicly viewable</span>
          </div>
        </div>

        {/* Flagged / Rejected */}
        <div className="bg-surface-container-lowest border border-outline-variant/70 p-5 rounded-lg shadow-sm">
          <div className="flex justify-between items-center text-xs uppercase tracking-caps text-on-surface-variant font-medium">
            <span>Flagged / Declined</span>
            <span className="bg-error-container text-on-error-container text-[10px] px-2 py-0.5 rounded-full font-semibold">
              Archived
            </span>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="font-serif text-4xl text-error font-normal">
              {stats.rejectedPhotos}
            </span>
            <span className="text-xs text-on-surface-variant">declined</span>
          </div>
        </div>

        {/* Total Guest Contributors */}
        <div className="bg-surface-container-lowest border border-outline-variant/70 p-5 rounded-lg shadow-sm">
          <div className="flex justify-between items-center text-xs uppercase tracking-caps text-on-surface-variant font-medium">
            <span>Guest Invitations</span>
            <Users className="w-4 h-4 text-secondary" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="font-serif text-4xl text-primary font-normal">
              {stats.totalGuests}
            </span>
            <span className="text-xs text-on-surface-variant">invited families</span>
          </div>
        </div>
      </div>

      {/* Photo status tabs */}
      <div className="flex gap-2 border-b border-outline-variant/60">
        {[
          { id: 'pending', label: `Pending Review (${pendingPhotos.length})` },
          { id: 'approved', label: `Approved Gallery (${approvedPhotos.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setPhotoView(tab.id);
              setSelectedIds([]);
              setFilterTag('all');
            }}
            className={`border-b-2 px-4 py-3 text-xs font-medium uppercase tracking-caps transition-colors ${
              photoView === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar & Bulk Actions */}
      <div className="bg-surface-container-low border border-outline-variant/70 rounded-lg p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: `All ${photoView === 'pending' ? 'Pending' : 'Approved'} (${photosToDisplay.length})` },
            { id: 'engagement', label: 'Tagged: Engagement' },
            { id: 'wedding', label: 'Tagged: Wedding' },
            { id: 'reception', label: 'Tagged: Reception' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTag(tab.id)}
              className={`px-3 py-1.5 rounded text-xs uppercase tracking-caps font-medium whitespace-nowrap transition-colors ${
                filterTag === tab.id
                  ? 'bg-primary text-surface shadow-sm'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {photoView === 'pending' && <div className="flex items-center space-x-3 pt-2 md:pt-0 border-t md:border-t-0 border-outline-variant/40">
          <label className="flex items-center space-x-2 text-xs uppercase tracking-caps text-on-surface-variant cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedIds.length === pendingPhotos.length && pendingPhotos.length > 0}
              onChange={toggleSelectAll}
              className="rounded border-outline-variant text-primary"
            />
            <span>Select All</span>
          </label>

          <button
            onClick={handleBatchApprove}
            disabled={selectedIds.length === 0}
            className="inline-flex items-center space-x-1.5 bg-primary text-surface px-4 py-2 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container disabled:opacity-40 transition-colors shadow-sm"
          >
            <CheckCheck className="w-3.5 h-3.5 text-secondary" />
            <span>Approve Selected ({selectedIds.length})</span>
          </button>
        </div>}
      </div>

      {/* Moderation Cards Grid */}
      {loading ? (
        <div className="text-center py-20 text-on-surface-variant text-sm">
          Loading moderation queue...
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="text-center py-16 bg-surface-container-lowest rounded border border-outline-variant p-8">
          <CheckCheck className="w-10 h-10 text-tertiary mx-auto mb-2 opacity-80" />
          <h3 className="font-serif text-xl text-primary font-medium">
            {photoView === 'pending' ? 'All caught up!' : 'No approved photos'}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            {photoView === 'pending'
              ? 'No memories currently pending in the moderation queue.'
              : 'Approved gallery photos will appear here, where they can be removed if needed.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhotos.map((photo) => (
            <article
              key={photo._id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col justify-between shadow-sm relative group hover:border-primary/40 transition-all"
            >
              {photoView === 'pending' && (
                <div className="absolute top-3 left-3 z-10 bg-surface/90 backdrop-blur-sm p-1.5 rounded border border-outline-variant/60">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(photo._id)}
                    onChange={() => toggleSelect(photo._id)}
                    aria-label={`Select photo from ${photo.uploader?.name || 'guest'}`}
                    className="rounded border-outline-variant text-primary"
                  />
                </div>
              )}

              {/* Event tag */}
              <div className="absolute top-3 right-3 z-10">
                <span className="bg-surface-container-lowest/95 backdrop-blur-sm border border-outline-variant text-primary text-[10px] uppercase tracking-caps px-2 py-0.5 rounded font-semibold shadow-sm">
                  {photo.eventType}
                </span>
              </div>

              {/* Photo Image */}
              <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                <img
                  src={photo.image?.secureUrl}
                  alt={photo.caption || 'Upload'}
                  onClick={() => setSelectedPhoto(photo)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  aria-label="View photo full size"
                  title="View photo full size"
                  className="absolute bottom-3 right-3 z-10 rounded-full bg-surface/90 p-2 text-primary shadow-sm transition-colors hover:bg-surface"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>

              {/* Details & Actions */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-outline-variant/40">
                    <span className="font-semibold text-primary">
                      {photo.uploader?.name || 'Guest'}
                    </span>
                    <span className="text-on-surface-variant text-[11px]">
                      {new Date(photo.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {photo.caption && (
                    <div className="mt-2.5 p-3 rounded bg-surface-container-low text-xs italic text-on-surface-variant line-clamp-3">
                      “{photo.caption}”
                    </div>
                  )}
                </div>

                {/* Moderation or gallery actions */}
                <div className="pt-3 border-t border-outline-variant/50 space-y-2">
                  {photoView === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApprove(photo._id)}
                        className="w-full bg-primary hover:bg-primary-container text-surface py-2.5 px-4 rounded text-xs uppercase tracking-caps font-medium flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                      >
                        <Check className="w-4 h-4 text-secondary" />
                        <span>Approve &amp; Publish</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(photo._id)}
                        className="w-full bg-surface-container-low hover:bg-error-container hover:text-on-error-container text-on-surface-variant border border-outline-variant py-2 px-3 rounded text-xs uppercase tracking-caps flex items-center justify-center space-x-1 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline Photograph</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(photo)}
                      className="w-full bg-error-container hover:bg-error/20 text-on-error-container border border-error/20 py-2.5 px-4 rounded text-xs uppercase tracking-caps font-medium flex items-center justify-center space-x-1.5 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete from Gallery</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {selectedPhoto && (
        <PhotoModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          showLike={false}
          heading={photoView === 'pending' ? 'PENDING PHOTO REVIEW' : 'APPROVED GALLERY PHOTO'}
        />
      )}
    </div>
  );
}
