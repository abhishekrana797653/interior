import React, { useId } from 'react';
import { ArrowUpRight, Heart, Star } from 'lucide-react';
import {
  GOOGLE_REVIEWS,
  INSTAGRAM_POSTS,
  STUDIO_SOCIAL_CONFIG,
} from '../data/residenceData';

function GoogleGIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function InstagramIcon({ size = 18 }) {
  const gradId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill={`url(#${gradId})`} />
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="3.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="#ffffff" strokeWidth="1.8" />
      <circle cx="16.2" cy="7.8" r="1.05" fill="#ffffff" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#25D366" />
      <path
        fill="#ffffff"
        d="M17.2 14.32c-.28-.14-1.66-.82-1.92-.91-.26-.1-.45-.14-.64.14-.19.28-.73.91-.9 1.1-.17.19-.33.21-.61.07-.28-.14-1.19-.44-2.27-1.4-.84-.75-1.4-1.67-1.57-1.95-.17-.28-.02-.43.12-.57.13-.13.28-.33.42-.49.14-.16.19-.28.28-.47.09-.19.05-.35-.02-.49-.07-.14-.64-1.53-.87-2.1-.23-.55-.46-.47-.64-.48h-.54c-.19 0-.49.07-.75.35-.26.28-.99.96-.99 2.34s1.01 2.72 1.15 2.91c.14.19 1.98 3.03 4.81 4.25.67.29 1.2.46 1.61.59.67.21 1.29.18 1.77.11.54-.08 1.66-.68 1.9-1.33.23-.66.23-1.22.16-1.33-.07-.12-.26-.19-.54-.33zM12 20.1c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.16.83.84-3.08-.2-.32A8.1 8.1 0 1 1 12 20.1z"
      />
    </svg>
  );
}

export function FlowerAILogo({ size = 20 }) {
  const petalGrad = useId();
  const centerGrad = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id={petalGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff7e2" />
          <stop offset="55%" stopColor="#f0cf88" />
          <stop offset="100%" stopColor="#d4a253" />
        </linearGradient>
        <radialGradient id={centerGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f0b84c" />
        </radialGradient>
      </defs>
      <g transform="translate(16 16)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            d="M0 -13 C3.1 -9.5 3.1 -4.2 0 -1.6 C-3.1 -4.2 -3.1 -9.5 0 -13 Z"
            fill={`url(#${petalGrad})`}
            opacity={angle % 90 === 0 ? 0.98 : 0.72}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="3.1" fill={`url(#${centerGrad})`} />
      </g>
    </svg>
  );
}

export function GoogleReviewsSection() {
  return (
    <section id="reviews" className="section-container">
      <div className="section-eyebrow">04 / CLIENT TESTIMONIALS</div>

      <div className="reviews-header">
        <div>
          <h2 className="section-heading">GOOGLE CLIENT REVIEWS</h2>
          <p className="studio-copy" style={{ marginTop: '14px' }}>
            Verified reflections from private residence commissions, penthouses, and coastal
            architectural interiors delivered by FORMA.
          </p>
        </div>

        <div className="google-summary-card">
          <div className="google-summary-top">
            <GoogleGIcon size={22} />
            <span className="google-summary-label">GOOGLE RATING</span>
          </div>
          <div className="google-summary-score-row">
            <span className="google-summary-score">{STUDIO_SOCIAL_CONFIG.googleRating}</span>
            <div className="google-stars-wrap" aria-label="4.9 out of 5 stars">
              {[0, 1, 2, 3, 4].map((starIdx) => (
                <Star key={starIdx} size={14} fill="#FBBC05" stroke="#FBBC05" />
              ))}
            </div>
          </div>
          <div className="google-summary-count">
            BASED ON {STUDIO_SOCIAL_CONFIG.googleReviewCount} REVIEWS
          </div>
          <a
            href={STUDIO_SOCIAL_CONFIG.googleMapsReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            style={{ marginTop: '14px', width: '100%', justifyContent: 'center' }}
          >
            VIEW ON GOOGLE MAPS <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <div className="reviews-grid">
        {GOOGLE_REVIEWS.map((item) => (
          <article key={item.id} className="review-card">
            <div className="review-card__top">
              <div className="review-author-wrap">
                <span className="review-avatar">{item.initials}</span>
                <div>
                  <div className="review-author">{item.author}</div>
                  <div className="review-time">{item.timeAgo}</div>
                </div>
              </div>
              <span className="review-google-pill" title="Google Review">
                <GoogleGIcon size={14} />
              </span>
            </div>

            <div className="review-stars-row" aria-label={`${item.rating} stars`}>
              {Array.from({ length: item.rating }).map((_, idx) => (
                <Star key={idx} size={13} fill="#FBBC05" stroke="#FBBC05" />
              ))}
              <span className="review-project-tag">{item.projectType}</span>
            </div>

            <p className="review-text">“{item.review}”</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function InstagramJournalSection() {
  return (
    <section id="journal" className="section-container">
      <div className="section-eyebrow">05 / INSTAGRAM JOURNAL</div>

      <div className="projects-header" style={{ marginBottom: '36px' }}>
        <div>
          <h2 className="section-heading">STUDIO DISPATCHES</h2>
          <p className="studio-copy" style={{ marginTop: '12px' }}>
            On-site architectural progress, material samples, and finished suites straight from{' '}
            <span style={{ color: 'var(--ink-primary)' }}>{STUDIO_SOCIAL_CONFIG.instagramHandle}</span>.
          </p>
        </div>

        <a
          href={STUDIO_SOCIAL_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
        >
          <InstagramIcon size={14} />
          FOLLOW {STUDIO_SOCIAL_CONFIG.instagramHandle}
          <ArrowUpRight size={13} />
        </a>
      </div>

      <div className="instagram-grid">
        {INSTAGRAM_POSTS.map((post) => (
          <a
            key={post.id}
            href={STUDIO_SOCIAL_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="instagram-card"
          >
            <img src={post.image} alt={post.caption} className="instagram-card__img" loading="lazy" />
            <div className="instagram-card__overlay">
              <div className="instagram-card__top">
                <span className="instagram-card__tag">{post.tag}</span>
                <span className="instagram-card__likes">
                  <Heart size={12} /> {post.likes}
                </span>
              </div>
              <p className="instagram-card__caption">{post.caption}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
