import React from 'react';

export default function Navbar({ isPastWalkthrough, activeSection, onScrollTop, onNavigateSection, onOpenIndex }) {
  const navItems = [
    { id: 'projects', label: 'PROJECTS' },
    { id: 'studio', label: 'STUDIO' },
    { id: 'services', label: 'SERVICES' },
    { id: 'contact', label: 'CONTACT' },
  ];

  return (
    <header className={`forma-nav ${isPastWalkthrough ? 'forma-nav--solid' : ''}`}>
      <button type="button" className="forma-nav__brand" onClick={onScrollTop}>
        FORMA
      </button>

      <nav className="forma-nav__links" aria-label="Primary navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`forma-nav__link ${activeSection === item.id ? 'forma-nav__link--active' : ''}`}
            onClick={() => onNavigateSection(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="forma-nav__right">
        <button
          type="button"
          className="forma-nav__descriptor"
          onClick={onOpenIndex}
          title="Open architectural walkthrough index"
          aria-label="Open architectural walkthrough index"
        >
          <span>
            RESIDENTIAL
            <br />
            INTERIORS
          </span>
          <span className="forma-nav__cluster-icon" aria-hidden="true">
            <span className="forma-nav__cluster-dot" />
            <span className="forma-nav__cluster-dot" />
            <span className="forma-nav__cluster-dot" />
            <span className="forma-nav__cluster-dot" />
          </span>
        </button>
      </div>
    </header>
  );
}
