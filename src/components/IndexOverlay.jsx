import React, { useEffect } from 'react';
import { X, ArrowUpRight, Play } from 'lucide-react';
import { WALKTHROUGH_SCENES } from '../data/residenceData';

export default function IndexOverlay({
  isOpen,
  activeSceneIndex,
  onClose,
  onSelectScene,
  onNavigateSection,
  onStartAutoTour,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="index-overlay" role="dialog" aria-modal="true" aria-label="Residence Index">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '20px',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.24em',
              color: 'var(--ink-muted)',
              textTransform: 'uppercase',
            }}
          >
            FORMA — ARCHITECTURAL WALKTHROUGH INDEX
          </div>
          <div
            style={{
              fontWeight: 300,
              fontSize: 'clamp(1.2rem, 2.2vw, 1.8rem)',
              marginTop: '6px',
              textTransform: 'uppercase',
            }}
          >
            CASA FORMA · EIGHT CONTINUOUS SPACES
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              onClose();
              onStartAutoTour();
            }}
          >
            <Play size={13} />
            AUTO TOUR
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            aria-label="Close residence index"
          >
            <X size={14} />
            CLOSE
          </button>
        </div>
      </div>

      <div className="index-grid">
        {WALKTHROUGH_SCENES.map((scene, idx) => (
          <button
            key={scene.id}
            type="button"
            className={`index-room-card ${
              idx === activeSceneIndex ? 'index-room-card--active' : ''
            }`}
            onClick={() => {
              onSelectScene(idx);
              onClose();
            }}
          >
            <img
              src={scene.image}
              alt={scene.titleLines.join(' ')}
              className="index-room-thumb"
              loading="lazy"
            />
            <div className="index-room-meta">
              <div className="index-room-code">{scene.eyebrow}</div>
              <div className="index-room-name">{scene.titleLines.join(' ')}</div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  letterSpacing: '0.12em',
                  color: 'var(--ink-muted)',
                  marginTop: '6px',
                }}
              >
                {scene.specs.area} · {scene.specs.zone}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '18px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
          {['projects', 'studio', 'services', 'contact'].map((sectionId) => (
            <button
              key={sectionId}
              type="button"
              onClick={() => {
                onClose();
                onNavigateSection(sectionId);
              }}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {sectionId}
              <ArrowUpRight size={12} />
            </button>
          ))}
        </div>

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9.5px',
            letterSpacing: '0.18em',
            color: 'var(--ink-muted)',
            textTransform: 'uppercase',
          }}
        >
          RESIDENTIAL INTERIORS · LOS ANGELES / ZURICH
        </div>
      </div>
    </div>
  );
}
