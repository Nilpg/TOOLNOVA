import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import './Header.css';

const NAV_ITEMS = [
  { path: '/', label: 'Home' },
  { path: '/tools', label: 'All Tools' },
  { path: '/categories', label: 'Categories' },
  { path: '/trending', label: 'Trending' },
  { path: '/blog', label: 'Blog' },
  { path: '/about', label: 'About' },
];

export function Header() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="header" role="banner">
      <div className="header__inner">
        <Link to="/" className="header__logo" aria-label="TOOLNOVA Home">
          <span className="header__logo-mark" aria-hidden="true">N</span>
          <span className="header__logo-text">TOOLNOVA</span>
        </Link>

        <nav className={`header__nav ${mobileOpen ? 'header__nav--open' : ''}`} role="navigation" aria-label="Main navigation">
          <ul className="header__nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`header__nav-link ${location.pathname === item.path ? 'header__nav-link--active' : ''}`}
                  aria-current={location.pathname === item.path ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <button className="header__search-btn" aria-label="Search tools" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </button>
          <button className="header__theme-btn" aria-label="Toggle theme" aria-pressed="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </button>
          <button className="header__mobile-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-controls="main-nav" aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            <span className="header__mobile-bar" aria-hidden="true" />
            <span className="header__mobile-bar" aria-hidden="true" />
            <span className="header__mobile-bar" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}