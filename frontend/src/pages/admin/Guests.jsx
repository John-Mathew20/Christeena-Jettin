import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { UserPlus, QrCode, Download, Copy, Check, Users, Shield } from 'lucide-react';

export default function Guests() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [newGuestModal, setNewGuestModal] = useState(false);
  const [qrModal, setQrModal] = useState(null); // { guest, inviteUrl, qrDataUrl }
  const [copied, setCopied] = useState(false);

  // New guest form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [passcode, setPasscode] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  const loadGuests = async () => {
    try {
      const res = await api.get('/admin/guests');
      if (res.data.success) {
        setGuests(res.data.guests);
      }
    } catch (e) {
      console.warn('Failed to load guests', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuests();
  }, []);

  const handleCreateGuest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/guests', {
        username,
        displayName,
        passcode,
        tableNumber,
      });
      if (res.data.success) {
        setGuests((prev) => [res.data.guest, ...prev]);
        setNewGuestModal(false);
        setUsername('');
        setDisplayName('');
        setPasscode('');
        setTableNumber('');
      }
    } catch (err) {
      alert(err.message || 'Failed to create guest');
    }
  };

  const handleShowQR = async (guestId) => {
    try {
      const res = await api.get(`/admin/guests/${guestId}/qr`);
      if (res.data.success) {
        setQrModal(res.data);
      }
    } catch (e) {
      alert(e.message || 'Failed to generate QR');
    }
  };

  const copyInviteLink = () => {
    if (!qrModal) return;
    navigator.clipboard.writeText(qrModal.inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-outline-variant/60 pb-6 gap-4">
        <div>
          <span className="text-xs uppercase font-sans tracking-caps text-secondary font-semibold">
            GUESTBOOK MANAGEMENT
          </span>
          <h1 className="font-serif text-3xl text-primary font-normal mt-1">
            Guest Invitations &amp; QR Codes
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Issue unique invitations, assign passcodes, and generate personalized QR codes for table place cards.
          </p>
        </div>

        <button
          onClick={() => setNewGuestModal(true)}
          className="inline-flex items-center space-x-1.5 bg-primary text-surface px-5 py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container transition-colors shadow-sm self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5 text-secondary" />
          <span>New Guest Invitation</span>
        </button>
      </div>

      {/* Guests Table */}
      <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-lg overflow-hidden shadow-card">
        {loading ? (
          <div className="text-center py-20 text-on-surface-variant text-sm">
            Loading guests registry...
          </div>
        ) : guests.length === 0 ? (
          <div className="text-center py-16 text-on-surface-variant text-sm">
            No guest invitations created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant/60 uppercase font-sans tracking-caps text-on-surface-variant text-[11px]">
                  <th className="py-3.5 px-5">Honored Guest</th>
                  <th className="py-3.5 px-5">Username</th>
                  <th className="py-3.5 px-5">Table Assignment</th>
                  <th className="py-3.5 px-5">Uploads</th>
                  <th className="py-3.5 px-5 text-right">QR Invitation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {guests.map((g) => (
                  <tr key={g._id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="py-4 px-5 font-medium text-primary text-sm font-serif">
                      {g.displayName}
                    </td>
                    <td className="py-4 px-5 text-secondary font-mono">
                      {g.username}
                    </td>
                    <td className="py-4 px-5 text-on-surface-variant">
                      {g.tableNumber || 'Unassigned'}
                    </td>
                    <td className="py-4 px-5 text-on-surface-variant">
                      {g.uploadCount || 0} / {g.maxUploads || 25}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => handleShowQR(g._id)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded border border-outline-variant hover:border-primary text-primary transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5 text-secondary" />
                        <span>View QR Code</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Create New Guest */}
      {newGuestModal && (
        <div className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest max-w-md w-full border border-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="border-b border-outline-variant/60 pb-3">
              <h3 className="font-serif text-xl text-primary font-medium">
                Create Guest Invitation
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Generate an invitation token &amp; passcode for an honored family.
              </p>
            </div>

            <form onSubmit={handleCreateGuest} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                  Display / Family Name *
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Dr. Mathew & Family"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. mathew.family"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                  Passcode *
                </label>
                <input
                  type="text"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="e.g. Mathew2026!"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-caps text-on-surface-variant font-medium">
                  Table Assignment
                </label>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. Table 3 (Groom Family)"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded px-3 py-2 text-sm text-primary"
                />
              </div>

              <div className="pt-3 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setNewGuestModal(false)}
                  className="w-1/2 border border-outline text-primary py-2.5 rounded text-xs uppercase tracking-caps"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-primary text-surface py-2.5 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container shadow-sm"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: View QR Code */}
      {qrModal && (
        <div className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest max-w-sm w-full border border-outline-variant rounded-lg p-6 sm:p-8 shadow-2xl text-center space-y-4">
            <h3 className="font-serif text-xl text-primary font-medium">
              Invitation QR Code
            </h3>
            <p className="text-xs text-on-surface-variant">
              For <strong className="text-primary">{qrModal.guest?.displayName}</strong>
            </p>

            <div className="p-4 bg-surface rounded border border-outline-variant/60 inline-block">
              <img
                src={qrModal.qrDataUrl}
                alt="Invitation QR Code"
                className="w-48 h-48 mx-auto"
              />
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <input
                type="text"
                readOnly
                value={qrModal.inviteUrl}
                className="w-full bg-surface-container-low border border-outline-variant rounded px-2.5 py-1.5 text-xs text-primary truncate"
              />
              <button
                onClick={copyInviteLink}
                className="p-2 border border-outline rounded hover:bg-surface-container"
                title="Copy link"
              >
                {copied ? <Check className="w-4 h-4 text-tertiary" /> : <Copy className="w-4 h-4 text-secondary" />}
              </button>
            </div>

            <div className="pt-2 flex space-x-2">
              <a
                href={qrModal.qrDataUrl}
                download={`QR_${qrModal.guest?.username || 'invitation'}.png`}
                className="w-full inline-flex items-center justify-center space-x-1.5 bg-primary text-surface py-2 rounded text-xs uppercase tracking-caps font-medium hover:bg-primary-container shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-secondary" />
                <span>Download PNG</span>
              </a>
            </div>

            <button
              onClick={() => setQrModal(null)}
              className="text-xs text-outline hover:text-primary mt-2 block mx-auto uppercase tracking-wider"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
