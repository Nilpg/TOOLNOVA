import { Link } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import './FeaturedTools.css';

const FEATURED_TOOLS = [
  {
    id: 'pdf-compressor',
    name: 'PDF Compressor',
    description: 'Reduce PDF file size while preserving quality',
    category: 'PDF & Documents',
    icon: '📄',
    path: '/tools/pdf-compressor',
    tags: ['Popular', 'Local'],
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    description: 'Compress JPG, PNG, WebP without quality loss',
    category: 'Images & Photos',
    icon: '🖼️',
    path: '/tools/image-compressor',
    tags: ['Popular', 'Local'],
  },
  {
    id: 'video-compressor',
    name: 'Video Compressor',
    description: 'Reduce video file size for sharing',
    category: 'Audio & Video',
    icon: '🎬',
    path: '/tools/video-compressor',
    tags: ['Beta', 'Local'],
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    description: 'Create custom QR codes for URLs, text, WiFi',
    category: 'Developer Tools',
    icon: '🔗',
    path: '/tools/qr-generator',
    tags: ['Popular', 'Local'],
  },
  {
    id: 'emi-calculator',
    name: 'EMI Calculator',
    description: 'Calculate loan EMIs with amortization schedule',
    category: 'Finance',
    icon: '💰',
    path: '/tools/emi-calculator',
    tags: ['Local', 'Accurate'],
  },
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate, and minify JSON',
    category: 'Developer Tools',
    icon: '🛠️',
    path: '/tools/json-formatter',
    tags: ['Popular', 'Local'],
  },
];

export function FeaturedTools() {
  return (
    <section className="featured" aria-labelledby="featured-title">
      <div className="container">
        <header className="featured__header">
          <h2 id="featured-title" className="featured__title">Featured Tools</h2>
          <p className="featured__subtitle">Start with our most popular tools</p>
          <Link to="/tools" className="featured__view-all">
            View all tools
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </header>
        <div className="featured__grid">
          {FEATURED_TOOLS.map((tool) => (
            <article key={tool.id} className="featured__card">
              <Link to={tool.path} className="featured__card-link" aria-label={`${tool.name} - ${tool.description}`}>
                <div className="featured__icon" aria-hidden="true">
                  {tool.icon}
                </div>
                <div className="featured__content">
                  <h3 className="featured__name">{tool.name}</h3>
                  <p className="featured__description">{tool.description}</p>
                  <div className="featured__meta">
                    <span className="featured__category">{tool.category}</span>
                    <div className="featured__tags">
                      {tool.tags.map((tag) => (
                        <span key={tag} className="featured__tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
              <div className="featured__action">
                <Button variant="outline" size="sm" asChild>
                  <Link to={tool.path}>Open Tool</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}