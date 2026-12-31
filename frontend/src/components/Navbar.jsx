import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Heart, Shield, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, isGuest, logout } = useAuth();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Memories', path: '/#memories' },
    { label: 'Gallery', path: '/gallery' },
    { label: 'Gifts & Address', path: '/address' },
  ];

  const handleNavClick = (path) => {
    setMobileOpen(false);
    if (path.startsWith('/#')) {
      const elementId = path.replace('/#', '');
      if (location.pathname === '/') {
        const elem = document.getElementById(elementId);
        if (elem) elem.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/', { state: { scrollTo: elementId } });
      }
    }
  };

  const handleSaveTheDate = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      document.getElementById('countdown')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: 'countdown' } });
    }
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path;
  };

  return (
    <header className="bg-surface/90 backdrop-blur-md border-b border-outline-variant/60 sticky top-0 z-50 transition-all duration-300">
      <div className="flex justify-between items-center w-full px-4 sm:px-6 lg:px-12 py-3 sm:py-4 max-w-7xl mx-auto">
        {/* Brand Monogram & Couple Name */}
        <Link to="/" className="flex items-center space-x-3 group">
          <span className="font-serif italic font-bold text-primary text-xl sm:text-2xl tracking-tight group-hover:text-secondary transition-colors">
            C &amp; J
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-lg sm:text-xl tracking-wider text-primary font-normal">
              Christeena <span className="italic text-secondary">&amp;</span> Jettin
            </span>
            <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-medium">
              Save The Date • 2026–2027
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-7">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              onClick={(e) => {
                if (link.path.startsWith('/#')) {
                  e.preventDefault();
                  handleNavClick(link.path);
                }
              }}
              className={`text-xs uppercase tracking-caps font-medium transition-colors pb-1 border-b ${
                isActive(link.path)
                  ? 'text-primary border-primary'
                  : 'text-on-surface-variant border-transparent hover:text-secondary hover:border-secondary/40'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Trailing CTAs (Admin / Guest / RSVP) */}
        <div className="hidden sm:flex items-center space-x-3">
          {isAdmin ? (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center space-x-1.5 bg-primary text-surface px-3.5 py-2 rounded text-xs uppercase tracking-wider hover:bg-primary-container transition-colors shadow-sm"
            >
              <Shield className="w-3.5 h-3.5 text-secondary" />
              <span>Admin Portal</span>
            </Link>
          ) : isGuest ? (
            <div className="flex items-center space-x-2">
              <Link
                to="/guest/my-uploads"
                className="inline-flex items-center space-x-1 text-xs uppercase tracking-wider text-secondary border border-secondary/50 px-3 py-1.5 rounded hover:bg-secondary-container/20 transition-colors"
              >
                <User className="w-3 h-3" />
                <span>My Uploads</span>
              </Link>
              <button
                onClick={logout}
                title="Log out"
                className="text-on-surface-variant hover:text-primary p-1.5"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="text-xs uppercase tracking-wider text-on-surface-variant hover:text-primary px-2.5 py-1.5 transition-colors font-medium"
              >
                Guest Login
              </Link>
              <button
                onClick={handleSaveTheDate}
                className="inline-flex items-center space-x-1.5 bg-primary text-surface px-4 py-2 rounded text-xs uppercase tracking-wider hover:bg-primary-container transition-colors shadow-sm"
              >
                <Heart className="w-3 h-3 text-secondary fill-secondary" />
                <span>Save The Date</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-primary focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="lg:hidden bg-surface border-b border-outline-variant px-6 py-6 space-y-4 shadow-lg animate-fadeIn">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                onClick={(e) => {
                  if (link.path.startsWith('/#')) {
                    e.preventDefault();
                    handleNavClick(link.path);
                  } else {
                    setMobileOpen(false);
                  }
                }}
                className="text-sm uppercase tracking-caps text-primary py-2 border-b border-outline-variant/30 hover:text-secondary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-outline-variant/60 flex flex-col space-y-2.5">
            {isAdmin ? (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center bg-primary text-surface py-2.5 rounded text-xs uppercase tracking-wider"
              >
                Concierge Admin Dashboard
              </Link>
            ) : isGuest ? (
              <>
                <Link
                  to="/guest/my-uploads"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center border border-secondary text-secondary py-2 rounded text-xs uppercase tracking-wider"
                >
                  My Uploads ({user?.name || user?.displayName})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full text-center text-xs text-on-surface-variant py-1"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center border border-outline text-primary py-2 rounded text-xs uppercase tracking-wider"
                >
                  Guest Passcode Login
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center text-xs text-outline py-1 hover:text-primary"
                >
                  Concierge Admin Access
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
