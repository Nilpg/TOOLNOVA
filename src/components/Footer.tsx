import { Link } from 'react-router-dom';
import './Footer.css';

const FOOTER_LINKS = {
  product: [
    { label: 'All Tools', path: '/tools' },
    { label: 'Categories', path: '/categories' },
    { label: 'Trending', path: '/trending' },
    { label: 'Blog', path: '/blog' },
    { label: 'About', path: '/about' },
  ],
  tools: [
    { label: 'PDF Tools', path: '/categories/pdf' },
    { label: 'Image Tools', path: '/categories/images' },
    { label: 'Video Tools', path: '/categories/video' },
    { label: 'Developer Tools', path: '/categories/developer' },
    { label: 'Finance Tools', path: '/categories/finance' },
  ],
  company: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Service', path: '/terms' },
    { label: 'Security', path: '/security' },
    { label: 'Contact', path: '/contact' },
  ],
  resources: [
    { label: 'Documentation', path: '/docs' },
    { label: 'API Reference', path: '/api' },
    { label: 'Status', path: '/status' },
    { label: 'Changelog', path: '/changelog' },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__logo" aria-label="TOOLNOVA Home">
            <span className="footer__logo-mark" aria-hidden="true">N</span>
            <span className="footer__logo-text">TOOLNOVA</span>
          </Link>
          <p className="footer__tagline">One Universe. Every Tool You Need.</p>
        </div>

        <nav className="footer__nav" aria-label="Footer navigation">
          <div className="footer__section">
            <h3 className="footer__section-title">Product</h3>
            <ul className="footer__list">
              {FOOTER_LINKS.product.map((link) => (
                <li key={link.path}><Link to={link.path} className="footer__link">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer__section">
            <h3 className="footer__section-title">Tools</h3>
            <ul className="footer__list">
              {FOOTER_LINKS.tools.map((link) => (
                <li key={link.path}><Link to={link.path} className="footer__link">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer__section">
            <h3 className="footer__section-title">Company</h3>
            <ul className="footer__list">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.path}><Link to={link.path} className="footer__link">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer__section">
            <h3 className="footer__section-title">Resources</h3>
            <ul className="footer__list">
              {FOOTER_LINKS.resources.map((link) => (
                <li key={link.path}><Link to={link.path} className="footer__link">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="footer__bottom">
        <p className="footer__copyright">© {currentYear} TOOLNOVA. All rights reserved.</p>
        <p className="footer__privacy">
          <Link to="/privacy" className="footer__link">Privacy</Link>
          {' '}·{' '}
          <Link to="/terms" className="footer__link">Terms</Link>
          {' '}·{' '}
          <Link to="/security" className="footer__link">Security</Link>
        </p>
      </div>
    </footer>
  );
}