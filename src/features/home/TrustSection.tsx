import './TrustSection.css';

const TRUST_ITEMS = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    title: 'Local-First Processing',
    description: 'Files never leave your browser. All processing happens client-side using WebAssembly and Web Workers.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    title: 'Privacy by Design',
    description: 'No tracking, no analytics, no accounts required. Your data stays yours — we cannot access it.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    ),
    title: 'Wide Format Support',
    description: 'PDF, JPG, PNG, WebP, HEIC, MP4, MOV, MP3, WAV, JSON, CSV, and 50+ more formats.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Always Available',
    description: 'No server downtime, no rate limits, no queue. Tools run instantly in your browser.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5" />
      </svg>
    ),
    title: 'Standards Compliant',
    description: 'Built on web standards: WebAssembly, Web Workers, Canvas, WebGL. No plugins required.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    title: 'Open Source Core',
    description: 'Processing engines are open source. Transparent, auditable, community-reviewed code.',
  },
];

export function TrustSection() {
  return (
    <section className="trust" aria-labelledby="trust-title">
      <div className="container">
        <header className="trust__header">
          <h2 id="trust-title" className="trust__title">Why TOOLNOVA?</h2>
          <p className="trust__subtitle">Built on principles that put you first</p>
        </header>
        <ul className="trust__grid">
          {TRUST_ITEMS.map((item, index) => (
            <li key={index} className="trust__card">
              <div className="trust__icon" aria-hidden="true">
                {item.icon}
              </div>
              <h3 className="trust__card-title">{item.title}</h3>
              <p className="trust__card-description">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}