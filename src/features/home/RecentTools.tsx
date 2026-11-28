import { Link } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import './RecentTools.css';

const RECENT_TOOLS = [
  { id: 'passport-photo', name: 'Passport Photo Maker', category: 'Images & Photos', path: '/tools/passport-photo', date: '2026-11-15' },
  { id: 'cover-letter', name: 'Cover Letter Generator', category: 'Career & Resume', path: '/tools/cover-letter', date: '2026-11-10' },
  { id: 'heic-to-jpg', name: 'HEIC to JPG Converter', category: 'Images & Photos', path: '/tools/heic-to-jpg', date: '2026-11-05' },
  { id: 'position-size', name: 'Trading Position Size', category: 'Finance', path: '/tools/position-size', date: '2026-11-01' },
  { id: 'timezone-converter', name: 'Time Zone Converter', category: 'Daily Utilities', path: '/tools/timezone-converter', date: '2026-10-28' },
  { id: 'url-encoder', name: 'URL Encoder/Decoder', category: 'Developer Tools', path: '/tools/url-encoder', date: '2026-10-25' },
];

export function RecentTools() {
  return (
    <section className="recent" aria-labelledby="recent-title">
      <div className="container">
        <header className="recent__header">
          <h2 id="recent-title" className="recent__title">Recently Added</h2>
          <p className="recent__subtitle">New tools added to the platform</p>
        </header>
        <div className="recent__grid">
          {RECENT_TOOLS.map((tool) => (
            <article key={tool.id} className="recent__card">
              <Link to={tool.path} className="recent__card-link" aria-label={`${tool.name} - added ${tool.date}`}>
                <div className="recent__content">
                  <h3 className="recent__name">{tool.name}</h3>
                  <span className="recent__category">{tool.category}</span>
                  <time className="recent__date" dateTime={tool.date}>
                    Added {formatDate(tool.date)}
                  </time>
                </div>
              </Link>
              <Button variant="outline" size="sm" asChild>
                <Link to={tool.path}>Try Now</Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}