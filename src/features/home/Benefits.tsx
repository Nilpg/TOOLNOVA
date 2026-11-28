import './Benefits.css';

const BENEFITS = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Instant Results',
    description: 'No upload, no queue, no waiting. Tools process in milliseconds directly in your browser.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: 'Zero Cost',
    description: 'Completely free. No subscriptions, no hidden fees, no premium tiers. Ever.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    title: 'Works Offline',
    description: 'Once loaded, tools work without internet. Perfect for travel or restricted networks.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    title: 'Global Ready',
    description: 'Supports international formats, currencies, time zones, and right-to-left languages.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5" />
      </svg>
    ),
    title: 'Standards-Based',
    description: 'Built on open web standards. No vendor lock-in, no proprietary formats.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    title: 'Team Friendly',
    description: 'Share tool links with colleagues. Consistent results across all browsers and devices.',
  },
];

export function Benefits() {
  return (
    <section className="benefits" aria-labelledby="benefits-title">
      <div className="container">
        <header className="benefits__header">
          <h2 id="benefits-title" className="benefits__title">Platform Benefits</h2>
          <p className="benefits__subtitle">Why thousands choose TOOLNOVA for their daily tasks</p>
        </header>
        <ul className="benefits__grid">
          {BENEFITS.map((benefit, index) => (
            <li key={index} className="benefits__card">
              <div className="benefits__icon" aria-hidden="true">
                {benefit.icon}
              </div>
              <h3 className="benefits__card-title">{benefit.title}</h3>
              <p className="benefits__card-description">{benefit.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}