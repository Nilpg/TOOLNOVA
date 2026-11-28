import { NEmblem } from '@components/three/NEmblem';
import { Button } from '@components/ui/Button';
import './Hero.css';

const CATEGORIES = [
  { id: 'pdf', label: 'PDF & Documents', icon: '📄', count: 7, path: '/categories/pdf' },
  { id: 'images', label: 'Images & Photos', icon: '🖼️', count: 7, path: '/categories/images' },
  { id: 'video', label: 'Audio & Video', icon: '🎬', count: 4, path: '/categories/video' },
  { id: 'ai', label: 'AI Productivity', icon: '🤖', count: 5, path: '/categories/ai' },
  { id: 'business', label: 'Business & Office', icon: '💼', count: 6, path: '/categories/business' },
  { id: 'career', label: 'Career & Resume', icon: '📋', count: 4, path: '/categories/career' },
  { id: 'education', label: 'Education', icon: '🎓', count: 5, path: '/categories/education' },
  { id: 'finance', label: 'Finance', icon: '💰', count: 5, path: '/categories/finance' },
  { id: 'developer', label: 'Developer Tools', icon: '🛠️', count: 5, path: '/categories/developer' },
  { id: 'utilities', label: 'Daily Utilities', icon: '🔧', count: 6, path: '/categories/utilities' },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__orb hero__orb--1" />
        <div className="hero__orb hero__orb--2" />
        <div className="hero__orb hero__orb--3" />
      </div>

      <div className="hero__container container">
        <div className="hero__content">
          <div className="hero__emblem-wrapper">
            <NEmblem size={280} ariaLabel="TOOLNOVA 3D animated emblem - metallic chrome N with orbital motion" />
          </div>

          <h1 id="hero-title" className="hero__title">
            TOOLNOVA
          </h1>
          <p className="hero__tagline">One Universe. Every Tool You Need.</p>

          <p className="hero__description">
            Discover and use high-quality online tools for documents, images, videos, productivity,
            education, business, finance, developers and everyday tasks.
            All processed locally in your browser — private, fast, and free.
          </p>

          <div className="hero__search" role="search">
            <label htmlFor="hero-search" className="sr-only">Search tools</label>
            <input
              id="hero-search"
              type="search"
              className="hero__search-input"
              placeholder="Search tools... (e.g., compress PDF, resize image, EMI calculator)"
              autoComplete="off"
              spellCheck={false}
            />
            <button className="hero__search-btn" aria-label="Search">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
          </div>

          <div className="hero__suggestions" aria-label="Trending searches">
            <span className="hero__suggestions-label">Trending:</span>
            <ul className="hero__suggestions-list">
              <li><button className="hero__suggestion-btn">Compress PDF</button></li>
              <li><button className="hero__suggestion-btn">Resize Image</button></li>
              <li><button className="hero__suggestion-btn">Video to MP3</button></li>
              <li><button className="hero__suggestion-btn">QR Code Generator</button></li>
              <li><button className="hero__suggestion-btn">EMI Calculator</button></li>
              <li><button className="hero__suggestion-btn">JSON Formatter</button></li>
            </ul>
          </div>

          <div className="hero__actions">
            <Button variant="primary" size="lg" asChild>
              <a href="/tools">Explore All Tools</a>
            </Button>
            <Button variant="secondary" size="lg" asChild>
              <a href="/categories">Browse Categories</a>
            </Button>
          </div>
        </div>

        <nav className="hero__categories" aria-label="Tool categories">
          <ul className="hero__categories-grid">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <a href={cat.path} className="hero__category-card">
                  <span className="hero__category-icon" aria-hidden="true">{cat.icon}</span>
                  <span className="hero__category-label">{cat.label}</span>
                  <span className="hero__category-count">{cat.count} tools</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="hero__scroll-indicator" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </div>
    </section>
  );
}