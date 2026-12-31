import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant/60 w-full mt-24">
      <div className="flex flex-col items-center justify-center text-center px-6 py-16 max-w-6xl mx-auto space-y-6">
        {/* Monogram Seal */}
        <div className="flex flex-col items-center space-y-2">
          <span className="font-serif italic font-bold text-primary text-3xl tracking-tight">
            C &amp; J
          </span>
          <span className="font-serif text-xl sm:text-2xl text-primary tracking-widest uppercase">
            Christeena &amp; Jettin
          </span>
          <p className="font-serif italic text-secondary text-sm">
            Two hearts. One story. One forever.
          </p>
        </div>

        <div className="flex items-center justify-center space-x-2 text-secondary">
          <span className="w-8 h-px bg-outline-variant"></span>
          <Heart className="w-4 h-4 fill-secondary" />
          <span className="w-8 h-px bg-outline-variant"></span>
        </div>

        <p className="text-body-sm text-on-surface-variant max-w-md mx-auto">
          Thank you for showering us with prayers, joyful blessings, and framing our most sacred covenant.
        </p>

        {/* Footer Navigation Links */}
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 pt-2 text-xs uppercase tracking-caps text-on-surface-variant font-medium">
          <Link to="/" className="hover:text-secondary transition-colors">Home</Link>
          <span className="text-outline-variant select-none">•</span>
          <Link to="/schedule" className="hover:text-secondary transition-colors">Schedule</Link>
          <span className="text-outline-variant select-none">•</span>
          <Link to="/gallery" className="hover:text-secondary transition-colors">Gallery</Link>
          <span className="text-outline-variant select-none">•</span>
          <Link to="/address" className="hover:text-secondary transition-colors">Gifts &amp; Address</Link>
          <span className="text-outline-variant select-none">•</span>
          <Link to="/admin/login" className="hover:text-secondary transition-colors">Concierge Admin</Link>
        </div>

        {/* Copyright */}
        <div className="pt-4 border-t border-outline-variant/40 w-full max-w-md text-center text-xs text-on-surface-variant/70">
          © 2026–2027 Christeena &amp; Jettin • Handcrafted Heirloom Edition
        </div>
      </div>
    </footer>
  );
}
