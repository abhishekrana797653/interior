import React, { useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import {
  PORTFOLIO_PROJECTS,
  STUDIO_DISCIPLINES,
  STUDIO_SOCIAL_CONFIG,
} from '../data/residenceData';
import { createBookingRecord, dispatchBookingEmailNotification } from '../utils/bookingStore';
import { InstagramIcon, WhatsAppIcon } from './ReviewsAndSocial';

export function StudioSection() {
  const materials = [
    { name: 'Board-Formed Architectural Concrete', origin: 'CAST-IN-PLACE · PACIFIC COAST' },
    { name: 'Rift-Sawn White Oak Millwork', origin: 'KILN-DRIED · NATURAL MATTE OIL' },
    { name: 'Thermally Broken Blackened Steel', origin: 'CUSTOM ARCHITECTURAL GLAZING' },
    { name: 'Honed Travertine & Raw Limestone', origin: 'UNFILLED QUARRY SLAB' },
    { name: 'Unbleached Belgian Linen & Bouclé', origin: 'LOOMED TEXTILE SPECIFICATION' },
  ];

  return (
    <section id="studio" className="section-container">
      <div className="section-eyebrow">01 / THE STUDIO</div>
      <div className="studio-manifest">
        <div>
          <h2 className="section-heading">
            ARCHITECTURAL INTERIORS SHAPED BY LIGHT, MASS, AND STILLNESS.
          </h2>
          <p className="studio-copy">
            FORMA is an international residential interior architecture practice. We strip away
            ornament to reveal honest structure—pairing monolithic concrete and blackened steel
            with warm rift oak, diffused daylight, and quiet courtyard greenery.
          </p>
          <p className="studio-copy">
            Every residence is conceived as a singular continuous sequence of volumes: spaces
            that breathe with ocean air, frame natural horizons, and age with understated grace.
          </p>

          <div className="studio-metrics">
            <div>
              <div className="metric-value">14+</div>
              <div className="metric-label">YEARS IN PRACTICE</div>
            </div>
            <div>
              <div className="metric-value">38</div>
              <div className="metric-label">COMPLETED RESIDENCES</div>
            </div>
            <div>
              <div className="metric-value">LA · ZRH</div>
              <div className="metric-label">ARCHITECTURAL STUDIOS</div>
            </div>
          </div>
        </div>

        <div className="studio-materials-card">
          <div className="studio-materials-title">MATERIAL SCHEDULE · CASA FORMA</div>
          {materials.map((mat) => (
            <div className="material-row" key={mat.name}>
              <div className="material-name">{mat.name}</div>
              <div className="material-origin">{mat.origin}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectsSection({ onReplayWalkthrough }) {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="section-container">
      <div className="section-eyebrow">02 / SELECTED WORK</div>
      <div className="projects-header">
        <h2 className="section-heading">RESIDENTIAL ARCHIVE</h2>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '14px' }}>
          <p className="projects-note">
            CURATED PRIVATE COMMISSIONS ACROSS COASTAL BLUFFS, DESERT COURTYARDS, AND URBAN
            PAVILIONS.
          </p>
          <button type="button" className="btn-ghost" onClick={onReplayWalkthrough}>
            REPLAY ONE-TAKE WALKTHROUGH
            <ArrowUpRight size={13} />
          </button>
        </div>
      </div>

      <div className="projects-grid">
        {PORTFOLIO_PROJECTS.map((proj) => (
          <button
            key={proj.id}
            type="button"
            className="project-card"
            onClick={() => setSelectedProject(proj)}
          >
            <div className="project-card__media">
              <img
                src={proj.image}
                alt={proj.title}
                className="project-card__img"
                loading="lazy"
              />
              <span className="project-card__badge">
                {proj.index} / {proj.year}
              </span>
            </div>
            <div className="project-card__body">
              <div className="project-card__meta">
                <span>{proj.location}</span>
                <span>{proj.area}</span>
              </div>
              <h3 className="project-card__title">{proj.title}</h3>
              <p className="project-card__summary">{proj.summary}</p>
              <div className="project-card__footer">
                <span>{proj.category}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  INSPECT DOSSIER <ArrowUpRight size={13} />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selectedProject && (
        <div
          className="project-modal-backdrop"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <div className="project-modal" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedProject.image}
              alt={selectedProject.title}
              className="project-modal__media"
            />
            <div className="project-modal__content">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  marginBottom: '18px',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.2em',
                    color: 'var(--ink-muted)',
                  }}
                >
                  {selectedProject.index} · {selectedProject.location} · {selectedProject.area}
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setSelectedProject(null)}
                >
                  <X size={13} /> CLOSE
                </button>
              </div>
              <h3 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.5rem)' }}>
                {selectedProject.title}
              </h3>
              <p className="studio-copy" style={{ marginTop: '16px', maxWidth: '68ch' }}>
                {selectedProject.summary}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginTop: '24px',
                }}
              >
                {selectedProject.materials.map((m) => (
                  <span key={m} className="scope-pill">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function ServicesSection() {
  return (
    <section id="services" className="section-container">
      <div className="section-eyebrow">03 / SERVICES &amp; METHODOLOGY</div>
      <h2 className="section-heading">FROM RAW VOLUME TO FURNISHED STILLNESS</h2>

      <div className="services-list">
        {STUDIO_DISCIPLINES.map((item) => (
          <div className="service-item" key={item.number}>
            <div className="service-item__num">{item.number} /</div>
            <h3 className="service-item__title">{item.title}</h3>
            <p className="service-item__desc">{item.summary}</p>
            <div className="service-item__tags">
              {item.deliverables.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ContactSection({ onBookingCreated, onOpenBookingsPortal }) {
  const scopes = [
    'FULL INTERIOR ARCHITECTURE',
    'NEW GROUND-UP RESIDENCE',
    'BESPOKE MILLWORK & STONE',
    'TURNKEY FURNISHING',
  ];

  const [selectedScope, setSelectedScope] = useState(scopes[0]);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    preferredDate: '',
    timeline: 'Q3 2026 — 2027',
    notes: '',
  });
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || isSubmitting) return;
    setIsSubmitting(true);

    const { record, bookings } = createBookingRecord({
      ...formState,
      scope: selectedScope,
    });
    if (onBookingCreated) {
      onBookingCreated(bookings, record);
    }

    const emailResult = await dispatchBookingEmailNotification(record);
    setEmailStatus(emailResult);
    setSubmittedRecord(record);
    setIsSubmitting(false);
  };

  const handleSendWhatsApp = (recordOverride = null) => {
    const src = recordOverride || formState;
    const parts = [
      `Hello FORMA Studio, I would like to book a consultation.`,
      recordOverride?.id ? `Booking Ref: ${recordOverride.id}` : '',
      `Discipline: ${recordOverride?.scope || selectedScope}`,
      src.name ? `Name: ${src.name}` : '',
      src.phone ? `Phone: ${src.phone}` : '',
      src.email ? `Email: ${src.email}` : '',
      src.location ? `Location: ${src.location}` : '',
      src.preferredDate ? `Preferred Date: ${src.preferredDate}` : '',
      src.timeline ? `Timeline: ${src.timeline}` : '',
      src.notes ? `Brief: ${src.notes}` : '',
    ].filter(Boolean);
    const url = `https://wa.me/${STUDIO_SOCIAL_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      parts.join('\n')
    )}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="contact" className="section-container">
      <div className="section-eyebrow">06 / PRIVATE INQUIRIES</div>
      <div className="contact-grid">
        <div>
          <h2 className="section-heading">COMMISSION A RESIDENCE</h2>
          <p className="studio-copy">
            We accept a limited number of private residential commissions each year to ensure
            principal involvement from schematic volume through final installation.
          </p>

          <div className="contact-details">
            <div>
              <div className="contact-detail-label">DIRECT INQUIRIES</div>
              <div className="contact-detail-value">studio@forma-interiors.com</div>
            </div>
            <div>
              <div className="contact-detail-label">WHATSAPP DESK</div>
              <div className="contact-detail-value">{STUDIO_SOCIAL_CONFIG.whatsappDisplay}</div>
            </div>
            <div>
              <div className="contact-detail-label">LOS ANGELES ATELIER</div>
              <div className="contact-detail-value">8420 Melrose Place, Suite 3B · CA 90069</div>
            </div>
            <div>
              <div className="contact-detail-label">ZURICH STUDIO</div>
              <div className="contact-detail-value">Talstrasse 64 · 8001 Zürich</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
            <button type="button" className="btn-ghost" onClick={handleSendWhatsApp}>
              <WhatsAppIcon size={14} /> CHAT ON WHATSAPP
            </button>
            <a
              href={STUDIO_SOCIAL_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <InstagramIcon size={14} /> {STUDIO_SOCIAL_CONFIG.instagramHandle}
            </a>
          </div>
        </div>

        <div className="contact-form">
          {submittedRecord ? (
            <div style={{ padding: '20px 0' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10.5px',
                  letterSpacing: '0.2em',
                  color: '#4ade80',
                  marginBottom: '16px',
                }}
              >
                <Check size={16} /> BOOKING CONFIRMED · REF {submittedRecord.id}
              </div>
              <h3
                style={{
                  fontWeight: 300,
                  fontSize: '1.6rem',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                }}
              >
                THANK YOU, {submittedRecord.name}.
              </h3>
              <p className="studio-copy" style={{ marginTop: 0 }}>
                Your consultation request for <strong>{submittedRecord.scope}</strong> has been
                logged under reference <strong>{submittedRecord.id}</strong>.
                {emailStatus?.sent
                  ? ' An instant email notification has also been dispatched to the studio.'
                  : ' Send a quick WhatsApp alert below so the studio responds immediately.'}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleSendWhatsApp(submittedRecord)}
                >
                  <WhatsAppIcon size={16} /> NOTIFY ON WHATSAPP NOW
                </button>
                {onOpenBookingsPortal && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={onOpenBookingsPortal}
                  >
                    VIEW IN STUDIO PORTAL
                  </button>
                )}
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setSubmittedRecord(null);
                    setEmailStatus(null);
                    setFormState({
                      name: '',
                      email: '',
                      phone: '',
                      location: '',
                      preferredDate: '',
                      timeline: 'Q3 2026 — 2027',
                      notes: '',
                    });
                  }}
                >
                  BOOK ANOTHER
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div className="booking-card-top">
                <span className="booking-card-eyebrow">PRIVATE CONSULTATION DOSSIER</span>
                <span className="booking-card-live">
                  <span className="booking-live-dot" /> ACCEPTING COMMISSIONS
                </span>
              </div>

              <div className="form-field">
                <label className="form-label">PROJECT DISCIPLINE</label>
                <div className="form-scope-grid">
                  {scopes.map((scope, idx) => (
                    <button
                      key={scope}
                      type="button"
                      className={`scope-tile ${selectedScope === scope ? 'scope-tile--active' : ''}`}
                      onClick={() => setSelectedScope(scope)}
                    >
                      <span className="scope-tile__num">0{idx + 1}</span>
                      <span className="scope-tile__name">{scope}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-name">
                    YOUR NAME
                  </label>
                  <input
                    id="forma-name"
                    type="text"
                    required
                    className="form-input"
                    placeholder="Elena Vance"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-email">
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="forma-email"
                    type="email"
                    required
                    className="form-input"
                    placeholder="elena@domain.com"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-phone">
                    PHONE / WHATSAPP NUMBER
                  </label>
                  <input
                    id="forma-phone"
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-location">
                    SITE LOCATION
                  </label>
                  <input
                    id="forma-location"
                    type="text"
                    className="form-input"
                    placeholder="Mumbai / Malibu / Dubai"
                    value={formState.location}
                    onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-date">
                    PREFERRED CONSULTATION DATE
                  </label>
                  <input
                    id="forma-date"
                    type="date"
                    className="form-input"
                    value={formState.preferredDate}
                    onChange={(e) => setFormState({ ...formState, preferredDate: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="forma-timeline">
                    TARGET TIMELINE
                  </label>
                  <input
                    id="forma-timeline"
                    type="text"
                    className="form-input"
                    value={formState.timeline}
                    onChange={(e) => setFormState({ ...formState, timeline: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="forma-notes">
                  ARCHITECTURAL BRIEF
                </label>
                <textarea
                  id="forma-notes"
                  rows={4}
                  className="form-textarea"
                  placeholder="Describe the residence scale, site conditions, and spatial ambitions..."
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'CONFIRMING BOOKING...' : 'CONFIRM CONSULTATION BOOKING'}
                  <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => handleSendWhatsApp()}
                >
                  <WhatsAppIcon size={14} />
                  SEND VIA WHATSAPP
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
