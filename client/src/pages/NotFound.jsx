import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '72px 24px', textAlign: 'center' }}>
      <div className="section-kicker">404 Error</div>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.5rem, 6vw, 4rem)',
          marginBottom: 12,
        }}
      >
        Page Not Found
      </h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 28px' }}>
        The story or page you are looking for may have been moved, deleted, or never existed.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary">
          Return Home
        </Link>
        <Link to="/explore" className="btn btn-secondary">
          <FiCompass size={16} /> Explore Blogs
        </Link>
      </div>
    </div>
  );
}
