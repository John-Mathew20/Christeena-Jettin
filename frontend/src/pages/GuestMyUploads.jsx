import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Trash2, Upload, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export default function GuestMyUploads() {
  const { user, isGuest } = useAuth();
  const navigate = useNavigate();
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    async function fetchMyUploads() {
      try {
        const res = await api.get('/memories/mine');
        if (res.data.success) {
          setUploads(res.data.memories);
        }
      } catch (err) {
        setError(err.message || 'Failed to load your uploads');
      } finally {
        setLoading(false);
      }
    }
    fetchMyUploads();
  }, [user, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you wish to delete this memory photograph?')) return;
    try {
      const res = await api.delete(`/memories/${id}`);
      if (res.data.success) {
        setUploads((prev) => prev.filter((m) => m._id !== id));
        setMessage('Photograph removed successfully.');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      setError(err.message || 'Could not delete memory');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-outline-variant/60 pb-6 gap-4">
        <div>
          <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
            GUEST PORTAL
          </span>
          <h1 className="font-serif text-3xl text-primary font-normal">
            My Uploaded Memories
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Logged in as <strong className="text-primary">{user?.name || user?.displayName}</strong>
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center space-x-2 bg-primary text-surface px-5 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm self-start sm:self-auto"
        >
          <Upload className="w-3.5 h-3.5 text-secondary" />
          <span>Upload Another Memory</span>
        </Link>
      </div>

      {message && (
        <div className="p-3.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-xs flex items-center space-x-2">
          <CheckCircle className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded bg-error-container text-on-error-container text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-on-surface-variant text-sm">
          Loading your memories...
        </div>
      ) : uploads.length === 0 ? (
        <div className="text-center py-16 bg-surface-container-low rounded border border-dashed border-outline-variant p-8">
          <h3 className="font-serif text-xl text-primary">No photographs uploaded yet</h3>
          <p className="text-xs text-on-surface-variant mt-1 mb-4">
            You haven't contributed any moments to the album yet.
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center space-x-2 bg-primary text-surface px-5 py-2.5 rounded text-xs uppercase tracking-caps"
          >
            <Upload className="w-3.5 h-3.5 text-secondary" />
            <span>Upload Your First Memory</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {uploads.map((item) => (
            <div
              key={item._id}
              className="bg-surface-container-lowest border border-outline-variant/70 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-square bg-surface-container">
                  <img
                    src={item.image?.secureUrl}
                    alt={item.caption || 'Upload'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5">
                    {item.status === 'approved' ? (
                      <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] uppercase font-sans tracking-caps font-semibold px-2.5 py-1 rounded shadow-sm flex items-center space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Live in Gallery</span>
                      </span>
                    ) : item.status === 'rejected' ? (
                      <span className="bg-error-container text-on-error-container text-[10px] uppercase font-sans tracking-caps font-semibold px-2.5 py-1 rounded shadow-sm">
                        Declined
                      </span>
                    ) : (
                      <span className="bg-secondary-container text-primary text-[10px] uppercase font-sans tracking-caps font-semibold px-2.5 py-1 rounded shadow-sm flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-secondary" />
                        <span>Pending Review</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-semibold">
                    {item.eventType}
                  </span>
                  {item.caption && (
                    <p className="text-xs text-on-surface-variant italic line-clamp-2">
                      “{item.caption}”
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 pt-0 border-t border-outline-variant/40 flex items-center justify-between text-xs">
                <span className="text-[11px] text-outline">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="text-on-surface-variant hover:text-error transition-colors p-1"
                  title="Delete photograph"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
