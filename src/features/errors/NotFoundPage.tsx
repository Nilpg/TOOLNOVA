import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="not-found-page__content">
        <h1 className="not-found-page__code">404</h1>
        <h2 className="not-found-page__title">Page Not Found</h2>
        <p className="not-found-page__message">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn--primary">Go Home</Link>
      </div>
    </div>
  );
}