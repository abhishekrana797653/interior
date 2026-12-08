import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import WalkthroughCanvas from './components/WalkthroughCanvas';
import WalkthroughOverlay from './components/WalkthroughOverlay';
import IndexOverlay from './components/IndexOverlay';
import BookingsModal from './components/BookingsModal';
import {
  ContactSection,
  ProjectsSection,
  ServicesSection,
  StudioSection,
} from './components/StudioSections';
import {
  GoogleReviewsSection,
  InstagramIcon,
  InstagramJournalSection,
  WhatsAppIcon,
} from './components/ReviewsAndSocial';
import FormaAssistant from './components/FormaAssistant';
import { STUDIO_SOCIAL_CONFIG, WALKTHROUGH_SCENES } from './data/residenceData';
import { getStoredBookings } from './utils/bookingStore';

export default function App() {
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const autoTourRef = useRef(null);

  const [uiProgress, setUiProgress] = useState(0);
  const [isPastWalkthrough, setIsPastWalkthrough] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isBookingsOpen, setIsBookingsOpen] = useState(false);
  const [bookings, setBookings] = useState(() => getStoredBookings());
  const [bookingToast, setBookingToast] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'bookings') {
      setIsBookingsOpen(true);
    }
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll('.studio-shell .section-container');
    if (!sections.length) return;

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((sec) => sec.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const stopAutoTour = useCallback(() => {
    if (autoTourRef.current) {
      cancelAnimationFrame(autoTourRef.current);
      autoTourRef.current = null;
    }
  }, []);

  useEffect(() => {
    let rafId = null;
    let targetProgress = 0;
    let currentProgress = 0;
    let lastReported = -1;

    const computeScrollMetrics = () => {
      const track = trackRef.current;
      if (!track) return;
      const scrollY = window.scrollY;
      const trackTop = track.offsetTop;
      const maxWalkScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = (scrollY - trackTop) / maxWalkScroll;
      targetProgress = Math.max(0, Math.min(1, raw));

      const past = scrollY > trackTop + maxWalkScroll - 24;
      setIsPastWalkthrough((prev) => (prev !== past ? past : prev));

      if (!past) {
        setActiveSection('');
      } else {
        const ids = ['studio', 'projects', 'services', 'reviews', 'journal', 'contact'];
        const probeY = scrollY + window.innerHeight * 0.35;
        let currentSec = '';
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && probeY >= el.offsetTop) {
            currentSec = id;
          }
        }
        setActiveSection(currentSec);
      }
    };

    const tick = () => {
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (Math.abs(targetProgress - currentProgress) < 0.00015) {
        currentProgress = targetProgress;
      }
      progressRef.current = currentProgress;

      if (Math.abs(currentProgress - lastReported) > 0.0008) {
        lastReported = currentProgress;
        setUiProgress(currentProgress);
      }

      rafId = requestAnimationFrame(tick);
    };

    computeScrollMetrics();
    currentProgress = targetProgress;
    progressRef.current = currentProgress;
    setUiProgress(currentProgress);
    window.addEventListener('scroll', computeScrollMetrics, { passive: true });
    window.addEventListener('resize', computeScrollMetrics, { passive: true });
    window.addEventListener('wheel', stopAutoTour, { passive: true });
    window.addEventListener('touchstart', stopAutoTour, { passive: true });

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      stopAutoTour();
      window.removeEventListener('scroll', computeScrollMetrics);
      window.removeEventListener('resize', computeScrollMetrics);
      window.removeEventListener('wheel', stopAutoTour);
      window.removeEventListener('touchstart', stopAutoTour);
    };
  }, [stopAutoTour]);

  const activeSceneIndex = useMemo(() => {
    const idx = WALKTHROUGH_SCENES.findIndex(
      (s) => uiProgress >= s.range[0] && uiProgress <= s.range[1]
    );
    return idx === -1 ? WALKTHROUGH_SCENES.length - 1 : idx;
  }, [uiProgress]);

  const scrollToProgress = useCallback(
    (progressTarget, behavior = 'smooth') => {
      stopAutoTour();
      const track = trackRef.current;
      if (!track) return;
      const maxWalkScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const y = track.offsetTop + Math.max(0, Math.min(1, progressTarget)) * maxWalkScroll;
      window.scrollTo({ top: y, behavior });
    },
    [stopAutoTour]
  );

  const handleSelectScene = useCallback(
    (sceneIdx) => {
      const scene = WALKTHROUGH_SCENES[sceneIdx];
      if (!scene) return;
      const span = scene.range[1] - scene.range[0];
      const restingOffset = sceneIdx === 0 ? 0 : scene.range[0] + span * 0.35;
      scrollToProgress(restingOffset);
    },
    [scrollToProgress]
  );

  const handleNavigateSection = useCallback(
    (sectionId) => {
      stopAutoTour();
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [stopAutoTour]
  );

  const handleStartAutoTour = useCallback(() => {
    stopAutoTour();
    const track = trackRef.current;
    if (!track) return;

    const maxWalkScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: 0, behavior: 'auto' });

    const durationMs = 16000;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / durationMs);
      window.scrollTo({ top: track.offsetTop + p * maxWalkScroll, behavior: 'auto' });
      if (p < 1) {
        autoTourRef.current = requestAnimationFrame(step);
      } else {
        autoTourRef.current = null;
      }
    };

    autoTourRef.current = requestAnimationFrame(step);
  }, [stopAutoTour]);

  const handleProgressBarClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / Math.max(rect.width, 1);
    scrollToProgress(Math.max(0, Math.min(1, ratio)));
  };

  const handleProgressKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToProgress(Math.min(1, progressRef.current + 0.08));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToProgress(Math.max(0, progressRef.current - 0.08));
    }
  };

  return (
    <div>
      <Navbar
        isPastWalkthrough={isPastWalkthrough}
        activeSection={activeSection}
        onScrollTop={() => scrollToProgress(0)}
        onNavigateSection={handleNavigateSection}
        onOpenIndex={() => setIsIndexOpen(true)}
      />

      <main>
        <section ref={trackRef} className="walkthrough-track" aria-label="Residence Walkthrough">
          <div className="walkthrough-stage">
            <WalkthroughCanvas progressRef={progressRef} />
            <div className="walkthrough-scrim" aria-hidden="true" />
            <WalkthroughOverlay
              progress={uiProgress}
              onEnterWalkthrough={() => handleSelectScene(1)}
            />

            <div
              className="walkthrough-progress-wrap"
              onClick={handleProgressBarClick}
              onKeyDown={handleProgressKeyDown}
              role="slider"
              aria-label="Walkthrough scroll progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(uiProgress * 100)}
              tabIndex={0}
            >
              <div className="walkthrough-progress-track">
                <div
                  className="walkthrough-progress-fill"
                  style={{ width: `${Math.max(2, uiProgress * 100)}%` }}
                />
              </div>
              <div className="walkthrough-progress-markers">
                {WALKTHROUGH_SCENES.map((scene, idx) => {
                  const pos =
                    idx === 0 ? 2 : idx === WALKTHROUGH_SCENES.length - 1 ? 97 : scene.range[0] * 100 + 4;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      className="walkthrough-progress-marker"
                      style={{ left: `${pos}%` }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        handleSelectScene(idx);
                      }}
                    >
                      {scene.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <div className="studio-shell">
          <StudioSection />
          <div className="hairline-divider" />
          <ProjectsSection onReplayWalkthrough={() => scrollToProgress(0)} />
          <div className="hairline-divider" />
          <ServicesSection />
          <div className="hairline-divider" />
          <GoogleReviewsSection />
          <div className="hairline-divider" />
          <InstagramJournalSection />
          <div className="hairline-divider" />
          <ContactSection
            onBookingCreated={(updatedBookings, latest) => {
              setBookings(updatedBookings);
              setBookingToast(latest);
              window.setTimeout(() => setBookingToast(null), 7000);
            }}
            onOpenBookingsPortal={() => setIsBookingsOpen(true)}
          />

          <footer className="forma-footer">
            <span>FORMA — INTERIOR DESIGN</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <a
                href={STUDIO_SOCIAL_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <InstagramIcon size={14} /> INSTAGRAM
              </a>
              <a
                href={`https://wa.me/${STUDIO_SOCIAL_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  STUDIO_SOCIAL_CONFIG.whatsappDefaultMessage
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <WhatsAppIcon size={14} /> WHATSAPP
              </a>
              <button
                type="button"
                className="footer-portal-btn"
                onClick={() => setIsBookingsOpen(true)}
              >
                STUDIO BOOKINGS ({bookings.filter((b) => b.status === 'NEW').length} NEW)
              </button>
            </span>
            <span>© {new Date().getFullYear()} FORMA STUDIO</span>
          </footer>
        </div>
      </main>

      {bookingToast && (
        <div className="booking-toast" role="status">
          <div>
            NEW BOOKING LOGGED · <strong>{bookingToast.id}</strong> ({bookingToast.name})
          </div>
          <button
            type="button"
            className="booking-toast__btn"
            onClick={() => {
              setBookingToast(null);
              setIsBookingsOpen(true);
            }}
          >
            OPEN PORTAL
          </button>
        </div>
      )}

      <FormaAssistant
        onSelectScene={handleSelectScene}
        onNavigateSection={handleNavigateSection}
      />

      <BookingsModal
        isOpen={isBookingsOpen}
        bookings={bookings}
        onBookingsChange={setBookings}
        onClose={() => setIsBookingsOpen(false)}
      />

      <IndexOverlay
        isOpen={isIndexOpen}
        activeSceneIndex={activeSceneIndex}
        onClose={() => setIsIndexOpen(false)}
        onSelectScene={handleSelectScene}
        onNavigateSection={handleNavigateSection}
        onStartAutoTour={handleStartAutoTour}
      />
    </div>
  );
}
