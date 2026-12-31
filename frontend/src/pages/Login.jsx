import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState(searchParams.get('guest') || '');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginGuest, loginGuestWithInvitation } = useAuth();
  const navigate = useNavigate();
  const qrAttempted = useRef(false);
  const invitationToken = searchParams.get('invite') || searchParams.get('token');
  const redirectTarget = searchParams.get('redirect') || '/guest/my-uploads';

  useEffect(() => {
    if (!invitationToken || qrAttempted.current) return;
    qrAttempted.current = true;
    setLoading(true);
    loginGuestWithInvitation(invitationToken)
      .then(() => navigate('/upload', { replace: true }))
      .catch((err) => {
        setError(err.message || 'This guest invitation QR code is invalid or expired.');
        setLoading(false);
      });
  }, [invitationToken, loginGuestWithInvitation, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginGuest(username, passcode);
      navigate(redirectTarget.startsWith('/') ? redirectTarget : '/guest/my-uploads');
    } catch (err) {
      setError(err.message || 'Invalid passcode. Please verify your invitation card.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-10 shadow-card space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full border border-secondary/50 bg-secondary-container/30 flex items-center justify-center mx-auto text-secondary shadow-sm">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-primary font-normal">
            Guest Passcode Login
          </h1>
          <p className="text-xs text-on-surface-variant max-w-xs mx-auto leading-relaxed">
            Please enter your invitation passcode from your wedding card to access your personalized upload portal.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-error-container text-on-error-container text-xs border border-error/20 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-error flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
              Guest Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your guest username"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
              Invitation Passcode
            </label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode..."
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center space-x-2 bg-primary text-surface py-3 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm disabled:opacity-50 pt-3"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-secondary" />
                <span>Verifying...</span>
              </>
            ) : (
              <span>Unlock Invitation</span>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link
            to="/admin/login"
            className="text-xs text-outline hover:text-primary transition-colors uppercase tracking-wider"
          >
            Looking for Concierge Admin Login?
          </Link>
        </div>
      </div>
    </div>
  );
}
