import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Inbox,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { STUDIO_SOCIAL_CONFIG } from '../data/residenceData';
import {
  createDemoBookings,
  deleteBookingRecord,
  exportBookingsCsv,
  formatRelativeTime,
  updateBookingInternalNote,
  updateBookingStatus,
} from '../utils/bookingStore';
import { WhatsAppIcon } from './ReviewsAndSocial';

const STATUS_OPTIONS = ['NEW', 'CONTACTED', 'SCHEDULED', 'ARCHIVED'];

export default function BookingsModal({ isOpen, bookings, onBookingsChange, onClose }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [customReply, setCustomReply] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = filter === 'ALL' || b.status === filter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        (b.location || '').toLowerCase().includes(q) ||
        (b.scope || '').toLowerCase().includes(q) ||
        (b.email || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, filter, searchQuery]);

  const selectedBooking = useMemo(() => {
    if (filteredBookings.length === 0) return null;
    return filteredBookings.find((b) => b.id === selectedId) || filteredBookings[0];
  }, [filteredBookings, selectedId]);

  useEffect(() => {
    if (selectedBooking) {
      setCustomReply(
        `Hello ${selectedBooking.name}, thank you for contacting FORMA (${selectedBooking.id}) regarding ${selectedBooking.scope}. Would you be available for a private architectural walkthrough call this week?`
      );
    }
  }, [selectedBooking?.id]);

  if (!isOpen) return null;

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === STUDIO_SOCIAL_CONFIG.adminPin) {
      setUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    window.setTimeout(() => setCopiedField(''), 1800);
  };

  const handleNoteChange = (id, text) => {
    onBookingsChange(updateBookingInternalNote(id, text));
    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 1400);
  };

  const counts = {
    total: bookings.length,
    newCount: bookings.filter((b) => b.status === 'NEW').length,
    contacted: bookings.filter((b) => b.status === 'CONTACTED').length,
    scheduled: bookings.filter((b) => b.status === 'SCHEDULED').length,
  };

  const emailConfigured = Boolean(STUDIO_SOCIAL_CONFIG.web3formsAccessKey?.trim());

  const getWhatsAppReplyUrl = (booking) => {
    const digits = (booking.phone || '').replace(/\D/g, '');
    const msg = encodeURIComponent(customReply);
    return digits ? `https://wa.me/${digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
  };

  return (
    <div
      className="project-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Studio Bookings Inbox"
    >
      <div className="bookings-modal bookings-modal--inbox" onClick={(e) => e.stopPropagation()}>
        <div className="bookings-modal__header">
          <div>
            <div className="section-eyebrow" style={{ marginBottom: '6px' }}>
              FORMA ATELIER · CLIENT INBOX
            </div>
            <h2 className="inbox-title">
              CONSULTATION INBOX
              {counts.newCount > 0 && (
                <span className="inbox-unread-pill">{counts.newCount} NEW</span>
              )}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {unlocked && bookings.length > 0 && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => exportBookingsCsv(bookings)}
              >
                <Download size={13} /> EXPORT CSV
              </button>
            )}
            <button type="button" className="btn-ghost" onClick={onClose}>
              <X size={14} /> CLOSE
            </button>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handlePinSubmit} className="bookings-pin-box">
            <div className="bookings-pin-icon">
              <Lock size={18} />
            </div>
            <h3 style={{ fontWeight: 300, fontSize: '1.35rem', textTransform: 'uppercase' }}>
              STUDIO PARTNER ACCESS
            </h3>
            <p className="studio-copy" style={{ marginTop: '8px', fontSize: '0.92rem' }}>
              Enter your Studio PIN to open the client consultation inbox. Default PIN:{' '}
              <strong>{STUDIO_SOCIAL_CONFIG.adminPin}</strong>
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '22px', flexWrap: 'wrap' }}>
              <input
                type="password"
                className="form-input"
                style={{ width: '180px', textAlign: 'center', letterSpacing: '0.32em' }}
                placeholder="••••"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                autoFocus
              />
              <button type="submit" className="btn-primary">
                UNLOCK INBOX
              </button>
            </div>
            {pinError && (
              <div className="inbox-pin-error">
                INCORRECT PIN — TRY {STUDIO_SOCIAL_CONFIG.adminPin}
              </div>
            )}
          </form>
        ) : (
          <div className="inbox-shell">
            <div className="inbox-top-strip">
              <div className={`alert-banner ${emailConfigured ? 'alert-banner--live' : ''}`}>
                <CheckCircle2 size={14} />
                <span>
                  {emailConfigured
                    ? `LIVE EMAIL ALERTS CONNECTED (${STUDIO_SOCIAL_CONFIG.studioEmail})`
                    : `LOCAL INBOX MODE · Add web3formsAccessKey in src/data/residenceData.js for automatic cross-device email alerts.`}
                </span>
              </div>

              <div className="inbox-mini-metrics">
                <span>
                  <strong>{counts.total}</strong> TOTAL
                </span>
                <span>
                  <strong style={{ color: '#e6c687' }}>{counts.newCount}</strong> NEW
                </span>
                <span>
                  <strong>{counts.contacted}</strong> CONTACTED
                </span>
                <span>
                  <strong style={{ color: '#4ade80' }}>{counts.scheduled}</strong> SCHEDULED
                </span>
              </div>
            </div>

            <div className="inbox-workspace">
              {/* Left Pane: Thread List */}
              <div className="inbox-sidebar">
                <div className="inbox-search-wrap">
                  <Search size={14} className="inbox-search-icon" />
                  <input
                    type="text"
                    className="inbox-search-input"
                    placeholder="Search client, ref ID, city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="inbox-filter-row">
                  {['ALL', ...STATUS_OPTIONS].map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`inbox-filter-tab ${
                        filter === status ? 'inbox-filter-tab--active' : ''
                      }`}
                      onClick={() => setFilter(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="inbox-thread-list">
                  {filteredBookings.length === 0 ? (
                    <div className="inbox-empty-left">
                      <Inbox size={22} style={{ opacity: 0.5, marginBottom: '10px' }} />
                      <div>No matching inquiries in inbox.</div>
                      {bookings.length === 0 && (
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ marginTop: '14px' }}
                          onClick={() => onBookingsChange(createDemoBookings())}
                        >
                          <Sparkles size={13} /> LOAD SAMPLE INQUIRIES
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredBookings.map((item) => {
                      const isActive = selectedBooking?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`inbox-thread ${isActive ? 'inbox-thread--active' : ''}`}
                          onClick={() => setSelectedId(item.id)}
                        >
                          <div className="inbox-thread__top">
                            <span className="inbox-thread__ref">
                              {item.status === 'NEW' && (
                                <span className="inbox-unread-dot" aria-hidden="true" />
                              )}
                              {item.id}
                            </span>
                            <span className="inbox-thread__time">
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </div>
                          <div className="inbox-thread__name">{item.name}</div>
                          <div className="inbox-thread__scope">{item.scope}</div>
                          {item.notes && (
                            <div className="inbox-thread__snippet">{item.notes}</div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Pane: Selected Client Dossier */}
              <div className="inbox-detail-pane">
                {selectedBooking ? (
                  <div key={selectedBooking.id} className="inbox-dossier">
                    <div className="inbox-dossier__head">
                      <div>
                        <div className="inbox-dossier__eyebrow">
                          <span>{selectedBooking.id}</span>
                          <span>·</span>
                          <span>{selectedBooking.scope}</span>
                          <span>·</span>
                          <span>{new Date(selectedBooking.createdAt).toLocaleString()}</span>
                        </div>
                        <h3 className="inbox-dossier__name">{selectedBooking.name}</h3>
                      </div>

                      <button
                        type="button"
                        className="ai-icon-btn"
                        title="Delete inquiry"
                        aria-label="Delete inquiry"
                        onClick={() => {
                          const next = deleteBookingRecord(selectedBooking.id);
                          onBookingsChange(next);
                          setSelectedId(next[0]?.id || null);
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Status Pipeline Stepper */}
                    <div className="inbox-status-bar">
                      <span className="inbox-status-bar__label">WORKFLOW STAGE</span>
                      <div className="inbox-status-pills">
                        {STATUS_OPTIONS.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`inbox-stage-pill ${
                              selectedBooking.status === st ? 'inbox-stage-pill--active' : ''
                            }`}
                            onClick={() =>
                              onBookingsChange(updateBookingStatus(selectedBooking.id, st))
                            }
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Client Coordinates */}
                    <div className="inbox-coords-grid">
                      <div className="inbox-coord-card">
                        <div className="inbox-coord-label">
                          <Mail size={12} /> EMAIL
                        </div>
                        <div className="inbox-coord-value">
                          <span>{selectedBooking.email}</span>
                          <button
                            type="button"
                            className="inbox-copy-btn"
                            onClick={() => handleCopy('email', selectedBooking.email)}
                            title="Copy email"
                          >
                            {copiedField === 'email' ? <Check size={12} /> : <Copy size={12} />}
                          </button>
                        </div>
                      </div>

                      <div className="inbox-coord-card">
                        <div className="inbox-coord-label">
                          <Phone size={12} /> PHONE / WHATSAPP
                        </div>
                        <div className="inbox-coord-value">
                          <span>{selectedBooking.phone || 'Not provided'}</span>
                          {selectedBooking.phone && (
                            <button
                              type="button"
                              className="inbox-copy-btn"
                              onClick={() => handleCopy('phone', selectedBooking.phone)}
                              title="Copy phone"
                            >
                              {copiedField === 'phone' ? <Check size={12} /> : <Copy size={12} />}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="inbox-coord-card">
                        <div className="inbox-coord-label">
                          <MapPin size={12} /> SITE LOCATION
                        </div>
                        <div className="inbox-coord-value">
                          {selectedBooking.location || 'Not specified'}
                        </div>
                      </div>

                      <div className="inbox-coord-card">
                        <div className="inbox-coord-label">
                          <Calendar size={12} /> SCHEDULE &amp; TIMELINE
                        </div>
                        <div className="inbox-coord-value">
                          {[selectedBooking.preferredDate, selectedBooking.timeline]
                            .filter(Boolean)
                            .join(' · ') || 'Flexible'}
                        </div>
                      </div>
                    </div>

                    {/* Client Brief */}
                    <div className="inbox-brief-box">
                      <div className="inbox-coord-label">ARCHITECTURAL BRIEF</div>
                      <p className="inbox-brief-text">
                        {selectedBooking.notes || 'No detailed architectural brief submitted.'}
                      </p>
                    </div>

                    {/* Internal Private Studio Notes */}
                    <div className="inbox-notes-box">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <label className="inbox-coord-label" htmlFor="studio-internal-note">
                          PRIVATE STUDIO NOTES
                        </label>
                        {noteSavedToast && <span className="inbox-saved-tag">SAVED</span>}
                      </div>
                      <textarea
                        id="studio-internal-note"
                        rows={2}
                        className="form-textarea inbox-note-input"
                        placeholder="Add internal follow-up notes, site visit thoughts, or fee tier..."
                        value={selectedBooking.internalNote || ''}
                        onChange={(e) => handleNoteChange(selectedBooking.id, e.target.value)}
                      />
                    </div>

                    {/* Quick Reply Composer */}
                    <div className="inbox-composer">
                      <label className="inbox-coord-label" htmlFor="inbox-reply-msg">
                        QUICK CLIENT RESPONSE DRAFT
                      </label>
                      <textarea
                        id="inbox-reply-msg"
                        rows={2}
                        className="form-textarea inbox-note-input"
                        value={customReply}
                        onChange={(e) => setCustomReply(e.target.value)}
                      />
                      <div className="booking-actions">
                        <a
                          href={getWhatsAppReplyUrl(selectedBooking)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          <WhatsAppIcon size={15} /> SEND WHATSAPP REPLY
                        </a>
                        <a
                          href={`mailto:${selectedBooking.email}?subject=${encodeURIComponent(
                            `FORMA Studio Consultation [${selectedBooking.id}]`
                          )}&body=${encodeURIComponent(customReply)}`}
                          className="btn-ghost"
                        >
                          <Mail size={13} /> SEND EMAIL REPLY
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="inbox-detail-empty">
                    Select a client inquiry on the left to view full details, update stage, or send
                    a WhatsApp / Email reply.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
