import { Link } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import './TrendingTools.css';

const TRENDING_TOOLS = [
  { id: 'pdf-merge', name: 'PDF Merge', category: 'PDF & Documents', trend: '+45%', path: '/tools/pdf-merge' },
  { id: 'bg-remover', name: 'Background Remover', category: 'Images & Photos', trend: '+38%', path: '/tools/bg-remover' },
  { id: 'video-to-mp3', name: 'Video to MP3', category: 'Audio & Video', trend: '+32%', path: '/tools/video-to-mp3' },
  { id: 'resume-builder', name: 'Resume Builder', category: 'Career & Resume', trend: '+28%', path: '/tools/resume-builder' },
  { id: 'gst-calculator', name: 'GST Calculator', category: 'Finance', trend: '+25%', path: '/tools/gst-calculator' },
  { id: 'base64-encoder', name: 'Base64 Encoder', category: 'Developer Tools', trend: '+22%', path: '/tools/base64-encoder' },
];

export function TrendingTools() {
  return (
    <section className="trending" aria-labelledby="trending-title">
      <div className="container">
        <header className="trending__header">
          <h2 id="trending-title" className="trending__title">Trending This Week</h2>
          <p className="trending__subtitle">Tools gaining popularity right now</p>
        </header>
        <div className="trending__list">
          {TRENDING_TOOLS.map((tool, index) => (
            <article key={tool.id} className="trending__item">
              <div className="trending__rank">{index + 1}</div>
              <Link to={tool.path} className="trending__link" aria-label={`${tool.name} - trending ${tool.trend}`}>
                <div className="trending__info">
                  <h3 className="trending__name">{tool.name}</h3>
                  <span className="trending__category">{tool.category}</span>
                </div>
                <div className="trending__trend" aria-label={`Trending up ${tool.trend}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                  <span>{tool.trend}</span>
                </div>
              </Link>
              <Button variant="ghost" size="sm" asChild>
                <Link to={tool.path}>Open</Link>
              </Button>
            </article>
          ))}
        </div>
        <div className="trending__cta">
          <Button variant="secondary" size="md" asChild>
            <Link to="/trending">View All Trending</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}