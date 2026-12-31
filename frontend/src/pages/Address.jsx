import React, { useState } from 'react';
import { Gift, Copy, Check, MapPin, Mail, Phone, Heart } from 'lucide-react';

export default function Address() {
  const [copied, setCopied] = useState(false);

  const addressDetails = {
    names: 'Christeena & Jettin',
    line1: 'Dattawadi, Akurdi',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411035',
    country: 'India',
    conciergeEmail: 'concierge@christeena-jettin.wedding',
    conciergePhone: '+91 98765 43210',
  };

  const fullAddress = `${addressDetails.names}\n${addressDetails.line1}\n${addressDetails.city}, ${addressDetails.state} ${addressDetails.postalCode}\n${addressDetails.country}`;

  const copyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="inline-flex items-center space-x-2 text-secondary mb-1">
          <Gift className="w-4 h-4" />
          <span className="text-xs uppercase font-sans tracking-caps font-semibold">
            SEND YOUR BLESSINGS
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl text-primary font-normal">
          Gifts &amp; Family Registry
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          For those who cannot join us in person, your love, prayers, and heartfelt blessings mean the world to us.
        </p>
      </div>

      {/* Main Address Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/80 rounded-lg p-6 sm:p-10 shadow-card max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-outline-variant/60">
          <div className="flex items-center space-x-2 text-primary font-serif text-xl font-medium">
            <MapPin className="w-5 h-5 text-secondary" />
            <span>Mailing &amp; Postal Address</span>
          </div>
          <button
            onClick={copyAddress}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded border border-outline-variant text-xs uppercase tracking-caps text-primary hover:border-primary transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-tertiary" />
                <span className="text-tertiary">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-secondary" />
                <span>Copy Address</span>
              </>
            )}
          </button>
        </div>

        {/* Address Content */}
        <div className="bg-surface-container-low/70 border border-outline-variant/40 rounded p-6 font-serif text-base text-primary space-y-1 leading-relaxed">
          <p className="font-semibold text-lg">{addressDetails.names}</p>
          <p>{addressDetails.line1}</p>
          <p>
            {addressDetails.city}, {addressDetails.state} {addressDetails.postalCode}
          </p>
          <p className="text-sm uppercase font-sans text-secondary pt-1 font-semibold">
            {addressDetails.country}
          </p>
        </div>

        <div className="text-center pt-2">
          <p className="text-xs italic text-on-surface-variant font-serif">
            “Your warm prayers, well-wishes, and presence remain our most cherished gift.”
          </p>
        </div>

        {/* Nuptial Concierge Contact */}
        <div className="pt-6 border-t border-outline-variant/50 space-y-3">
          <span className="text-[10px] uppercase font-sans tracking-caps text-secondary font-semibold block">
            NEED ASSISTANCE?
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-on-surface-variant">
            <div className="flex items-center space-x-2">
              <Mail className="w-4 h-4 text-secondary flex-shrink-0" />
              <span>{addressDetails.conciergeEmail}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-secondary flex-shrink-0" />
              <span>{addressDetails.conciergePhone}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
