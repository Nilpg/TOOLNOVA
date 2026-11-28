import { Link } from 'react-router-dom';
import './PrivacySection.css';

const PRIVACY_POINTS = [
  {
    title: 'No Data Collection',
    description: 'We do not collect, store, or process any personal data. No accounts, no tracking, no analytics.',
  },
  {
    title: 'Local Processing Only',
    description: 'All file operations happen in your browser using WebAssembly and Web Workers. Files never touch our servers.',
  },
  {
    title: 'No File Retention',
    description: 'Files are processed in memory and automatically cleared when you close the tab. We cannot access your files.',
  },
  {
    title: 'No Third-Party Scripts',
    description: 'Zero third-party trackers, ads, or analytics. The only network requests are for the application code itself.',
  },
  {
    title: 'Open Source Engines',
    description: 'Processing libraries are open source and auditable. Transparency builds trust.',
  },
  {
    title: 'HTTPS Everywhere',
    description: 'Served exclusively over HTTPS with strict security headers (CSP, HSTS, X-Frame-Options, etc.).',
  },
];

export function PrivacySection() {
  return (
    <section className="privacy" aria-labelledby="privacy-title">
      <div className="container">
        <header className="privacy__header">
          <h2 id="privacy-title" className="privacy__title">Privacy & Security</h2>
          <p className="privacy__subtitle">Your data never leaves your device. Period.</p>
        </header>
        <ul className="privacy__grid">
          {PRIVACY_POINTS.map((point, index) => (
            <li key={index} className="privacy__card">
              <h3 className="privacy__card-title">{point.title}</h3>
              <p className="privacy__card-description">{point.description}</p>
            </li>
          ))}
        </ul>
        <div className="privacy__cta">
          <Link to="/privacy" className="privacy__link">
            Read Full Privacy Policy
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}