import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await loginAdmin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid admin email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-10 shadow-card space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full border border-secondary/50 bg-secondary-container/30 flex items-center justify-center mx-auto text-secondary shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-primary font-normal">
            Concierge Admin Access
          </h1>
          <p className="text-xs text-on-surface-variant max-w-xs mx-auto leading-relaxed">
            Authorized nuptial moderation &amp; invitation settings for Christeena &amp; Jettin.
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
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3.5 py-2.5 text-sm text-primary focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase font-sans tracking-caps text-on-surface-variant block font-medium">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password..."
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
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Enter Portal</span>
            )}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link
            to="/login"
            className="text-xs text-outline hover:text-primary transition-colors uppercase tracking-wider"
          >
            Return to Guest Passcode Login
          </Link>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="text-xs text-secondary hover:text-primary transition-colors uppercase tracking-wider"
          >
            Back to Wedding Website
          </Link>
        </div>
      </div>
    </div>
  );
}
