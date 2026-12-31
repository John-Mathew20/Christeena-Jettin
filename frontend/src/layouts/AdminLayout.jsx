import React, { useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ExternalLink, LogOut, CheckSquare, Settings as SettingsIcon, Users, LayoutDashboard } from 'lucide-react';

export default function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin) {
      navigate('/admin/login');
    }
  }, [loading, isAdmin, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-sm text-on-surface-variant">
        Verifying concierge access...
      </div>
    );
  }

  if (!isAdmin) return null;

  const tabs = [
    { label: 'Photo Moderation', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Invitation Settings', path: '/admin/settings', icon: SettingsIcon },
    { label: 'Guest Management & QR', path: '/admin/guests', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col justify-between">
      {/* Top Navigation Bar (Editorial Admin Header from Stitch) */}
      <header className="bg-surface/95 backdrop-blur-md sticky top-0 z-50 border-b border-outline-variant/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Brand & Admin Identity */}
          <div className="flex items-center space-x-4">
            <Link to="/admin/dashboard" className="flex items-center space-x-3">
              <span className="font-serif italic font-bold text-primary text-xl tracking-tight">
                C &amp; J
              </span>
              <div className="border-l border-outline-variant/60 pl-3 hidden sm:block">
                <span className="font-serif text-sm text-primary tracking-wide block leading-none font-medium">
                  Christeena &amp; Jettin
                </span>
                <span className="text-[9px] uppercase font-sans tracking-caps text-secondary block mt-0.5">
                  Nuptial Concierge &amp; Curation Portal
                </span>
              </div>
            </Link>

            {/* Pulsating Sage Dot */}
            <div className="hidden xl:flex items-center gap-2 bg-tertiary-fixed/60 border border-outline-variant/40 px-3 py-1 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-on-tertiary-container opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-on-tertiary-container"></span>
              </span>
              <span className="text-[10px] uppercase font-sans tracking-caps text-on-tertiary-fixed font-semibold">
                Live Concierge Sync
              </span>
            </div>
          </div>

          {/* Quick Navigation Tabs */}
          <nav className="flex items-center space-x-2 sm:space-x-4 text-xs uppercase tracking-caps font-medium">
            {tabs.map((tab) => {
              const active = location.pathname === tab.path;
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  className={`px-3 py-1.5 rounded transition-colors flex items-center space-x-1.5 ${
                    active
                      ? 'bg-primary text-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Admin User Avatar & Public Site Direct Link */}
          <div className="flex items-center space-x-3">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center space-x-1 text-xs uppercase tracking-caps text-secondary hover:text-primary transition-colors border-b border-secondary/40 pb-0.5"
            >
              <span className="hidden sm:inline">View Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center space-x-2 pl-2 border-l border-outline-variant/60">
              <button
                onClick={logout}
                title="Log out from Admin"
                className="p-1.5 text-on-surface-variant hover:text-error transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        <Outlet />
      </main>

      {/* Admin Footer */}
      <footer className="bg-surface-container-low border-t border-outline-variant/50 py-6 text-center text-xs text-on-surface-variant">
        <p>© 2026–2027 Christeena &amp; Jettin • Nuptial Concierge Administration Panel</p>
      </footer>
    </div>
  );
}
